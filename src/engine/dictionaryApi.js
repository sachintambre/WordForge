const fetchWordDetails = async (word, signal) => {
  const normalizedWord = word.trim().toLowerCase();

  if (!normalizedWord) {
    throw new Error("Please select a word.");
  }

  const response = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalizedWord)}`,
    { signal },
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("No definition is available for this word.");
    }

    throw new Error("Unable to load the definition. Please try again.");
  }

  const data = await response.json();

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("No definition is available for this word.");
  }

  return data;
};

export default fetchWordDetails;
