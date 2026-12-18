class TrieNode {
  constructor() {
    this.children = new Map();
    this.isWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let current = this.root;

    for (const letter of word) {
      if (!current.children.has(letter)) {
        current.children.set(letter, new TrieNode());
      }

      current = current.children.get(letter);
    }

    current.isWord = true;
  }

  searchPrefix(prefix) {
    let current = this.root;

    for (const letter of prefix) {
      if (!current.children.has(letter)) {
        return null;
      }

      current = current.children.get(letter);
    }

    return current;
  }
}

export default Trie;
