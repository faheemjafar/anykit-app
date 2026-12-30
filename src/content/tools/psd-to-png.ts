import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "PSD to PNG – Open Photoshop Files & Export Layers Online",
  seoDescription:
    "Convert a Photoshop PSD to PNG without Photoshop, preview it, switch layers on and off and export any layer or all layers as transparent PNGs. Private, runs in your browser.",
  intro:
    "Drop a .psd file to see it, save the flattened image as a PNG and export its layers. Transparency is kept. Layers can be switched on and off to rebuild the image, downloaded one by one, or saved together as a ZIP of PNG files. The file is read in your browser and never uploaded.",
  sections: [
    {
      heading: "Flattened image and layers",
      paragraphs: [
        "Most PSD files contain a flattened copy of the image that Photoshop saved with the file (the Maximize Compatibility option). That copy is used by default, so the PNG matches what Photoshop shows, including masks and layer effects.",
        "If you turn layers off, or the file has no saved copy, the image is built from the visible layers instead, using each layer's position, opacity and blend mode. Layer masks, layer styles, adjustment layers and smart filters are not applied in that mode, so the result can differ from Photoshop.",
      ],
    },
    {
      heading: "Exporting layers",
      bullets: [
        "Each layer is saved as a PNG cropped to its own pixels, or placed on a transparent canvas the size of the image if you turn on Full canvas size.",
        "The ZIP names files in stacking order, for example 01_Logo.png, with the top layer first. Layers inside groups are included.",
        "Layers with no pixels, such as adjustment layers, are skipped. Layers hidden in the file are listed and exported too.",
      ],
    },
    {
      heading: "Limits",
      paragraphs: ["Files up to 300 MB are accepted, but very large images may exceed what your browser can draw. PSB (large document) files are opened as well. CMYK, Lab and 16 or 32-bit files are converted to screen colours, which can change colours slightly."],
    },
  ],
  howTo: [
    { name: "Open the PSD", text: "Drop the .psd file onto the tool or click to browse." },
    { name: "Check the preview", text: "Compare the saved preview with the visible layers, and turn layers on or off with the eye buttons." },
    { name: "Download", text: "Download the PNG, a single layer, or all layers as a ZIP." },
  ],
  faqs: [
    { question: "Is my PSD uploaded anywhere?", answer: "No. The file is read and converted in your browser." },
    { question: "Why does the layers version look different from Photoshop?", answer: "Layer masks, layer styles and adjustment layers are not applied when the image is rebuilt from layers. Use the saved preview for an exact match." },
    { question: "Is transparency kept?", answer: "Yes. PNG keeps the alpha channel for the flattened image and for every layer." },
    { question: "Can it save JPG or WebP?", answer: "Not here. Download the PNG and use the Image Converter for other formats." },
  ],
  related: ["image-converter", "heic-to-jpg", "image-compressor"],
};

export default content;
