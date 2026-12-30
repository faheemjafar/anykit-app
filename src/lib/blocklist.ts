import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";

const matcher = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
const HATE_TERMS = /\b(nazis?|hitler|kkk|pedo)\b/i;

/** True when the text contains profanity, a slur, sexual content or a hate-group term. Errs towards blocking. */
export const isBlocked = (text: string) => matcher.hasMatch(text) || HATE_TERMS.test(text);
