import words from "an-array-of-english-words";
import Trie from "./trie";

const dictionary = new Trie();

words.forEach((word) => {
  const normalizedWord = word.toLowerCase();

  if (/^[a-z]+$/.test(normalizedWord) && normalizedWord.length >= 3) {
    dictionary.insert(normalizedWord);
  }
});

export default dictionary;
