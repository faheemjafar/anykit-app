import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initializeCanvas, readPsd, writePsd } from "ag-psd";
import { toRgba8, canvasBlend, checkPsd, collectLayers, isBlank, layerFileNames } from "./psd";

initializeCanvas(
  () => { throw new Error("canvas is not available in Node"); },
  (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }) as ImageData,
);

const solid = (w: number, h: number, [r, g, b, a]: number[]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([r, g, b, a], i * 4);
  return { width: w, height: h, data };
};

const sample = () =>
  writePsd({
    width: 6,
    height: 4,
    imageData: solid(6, 4, [10, 20, 30, 255]),
    children: [
      { name: "Background", left: 0, top: 0, imageData: solid(6, 4, [255, 0, 0, 255]) },
      { name: "Props", opacity: 0.5, children: [{ name: "Dot", left: 2, top: 1, imageData: solid(2, 2, [0, 0, 255, 128]), hidden: true }] },
      { name: "Top", left: 1, top: 1, imageData: solid(3, 2, [0, 255, 0, 255]) },
    ],
  });

describe("checkPsd", () => {
  it("accepts a real PSD and rejects other data", () => {
    assert.equal(checkPsd(new Uint8Array(sample())), "psd");
    assert.equal(checkPsd(new TextEncoder().encode("hello world, this is not a photoshop file")), null);
    assert.equal(checkPsd(new Uint8Array(0)), null);
  });
  it("tells PSB (version 2) apart and rejects unknown versions", () => {
    const head = (v: number) => Uint8Array.from([0x38, 0x42, 0x50, 0x53, 0, v, ...new Array(20).fill(0)]);
    assert.equal(checkPsd(head(2)), "psb");
    assert.equal(checkPsd(head(3)), null);
  });
});

describe("reading a PSD", () => {
  const psd = readPsd(new Uint8Array(sample()), { useImageData: true, skipThumbnail: true });
  const tree = collectLayers(psd.children);
  it("keeps the canvas size", () => assert.deepEqual([psd.width, psd.height], [6, 4]));
  it("finds 3 pixel layers in 1 group, topmost first", () => {
    assert.equal(tree.layers.length, 3);
    assert.equal(tree.groups, 1);
    assert.deepEqual(tree.layers.map((l) => l.name), ["Top", "Dot", "Background"]);
  });
  it("keeps position, size and group path", () => {
    const dot = tree.layers[1];
    assert.deepEqual([dot.x, dot.y, dot.pixels.width, dot.pixels.height], [2, 1, 2, 2]);
    assert.deepEqual(dot.groups, ["Props"]);
  });
  it("inherits hidden state and opacity from the group", () => {
    const dot = tree.layers[1];
    assert.equal(dot.hidden, true);
    assert.ok(Math.abs(dot.opacity - 0.5) < 0.01);
    assert.equal(tree.layers[0].hidden, false);
  });
  it("keeps transparency", () => {
    assert.equal(tree.layers[1].pixels.data[3], 128);
    assert.equal(tree.layers[2].pixels.data[3], 255);
    assert.equal(isBlank(tree.layers[1].pixels), false);
  });
  it("keeps colours", () => assert.deepEqual(Array.from(tree.layers[2].pixels.data.slice(0, 4)), [255, 0, 0, 255]));
});

describe("collectLayers", () => {
  it("counts layers without pixels as empty and survives no layers", () => {
    const t = collectLayers([{ name: "Adjustment" }, { name: "Zero", imageData: { width: 0, height: 0, data: new Uint8Array(0) } }]);
    assert.deepEqual([t.layers.length, t.empty, t.groups], [0, 2, 0]);
    assert.deepEqual(collectLayers(undefined), { layers: [], groups: 0, empty: 0 });
  });
  it("walks nested groups", () => {
    const px = solid(1, 1, [0, 0, 0, 255]);
    const t = collectLayers([{ name: "A", children: [{ name: "B", children: [{ name: "C", imageData: px }] }] }]);
    assert.deepEqual(t.layers[0].groups, ["A", "B"]);
    assert.equal(t.groups, 2);
  });
});

describe("layerFileNames", () => {
  it("numbers, sanitises and keeps duplicates apart", () => {
    assert.deepEqual(layerFileNames([{ name: "Logo" }, { name: "Logo" }, { name: 'a/b:c*"d' }, { name: "  " }, { name: "../x" }]), ["1_Logo.png", "2_Logo.png", "3_a_b_c_d.png", "4_Layer.png", "5__x.png"]);
  });
  it("pads numbers to the count", () => {
    const names = layerFileNames(Array.from({ length: 12 }, () => ({ name: "L" })));
    assert.equal(names[0], "01_L.png");
    assert.equal(names[11], "12_L.png");
  });
  it("keeps Bangla and Arabic names and caps the length", () => {
    assert.equal(layerFileNames([{ name: "আনিকা" }])[0], "1_আনিকা.png");
    assert.ok(layerFileNames([{ name: "x".repeat(300) }])[0].length < 95);
  });
});

describe("toRgba8", () => {
  it("scales 16-bit values", () => assert.deepEqual(Array.from(toRgba8({ width: 1, height: 1, data: new Uint16Array([0, 32896, 65535, 65535]) }).data), [0, 128, 255, 255]));
  it("encodes linear float values and clamps", () => {
    assert.deepEqual(Array.from(toRgba8({ width: 1, height: 1, data: new Float32Array([0, 1, 2, 0.5]) }).data), [0, 255, 255, 128]);
    assert.deepEqual(Array.from(toRgba8({ width: 1, height: 1, data: new Float32Array([-1, 0.18, 1, 1]) }).data).slice(0, 2), [0, 118]);
  });
  it("passes 8-bit data through", () => {
    const p = { width: 1, height: 1, data: new Uint8ClampedArray([1, 2, 3, 4]) };
    assert.equal(toRgba8(p).data, p.data);
  });
});

describe("canvasBlend", () => {
  it("maps known modes and falls back to normal", () => {
    assert.equal(canvasBlend("color dodge"), "color-dodge");
    assert.equal(canvasBlend("multiply"), "multiply");
    assert.equal(canvasBlend("linear burn"), "source-over");
    assert.equal(canvasBlend("normal"), "source-over");
  });
});
