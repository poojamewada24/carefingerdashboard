
const SEND_NULL_VALUE = null;

const storeData = (key, value) => {
  try {
    const parsedValue =
      typeof value === "object" ? JSON.stringify(value) : value;
    localStorage.setItem(key, parsedValue);
  } catch (error) {
    console.error(error);
  }
};

const retrieveData = (key) => {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return SEND_NULL_VALUE;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch (error) {
    console.error(error);
    return SEND_NULL_VALUE;
  }
};

const removeData = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(error);
  }
};

const clearData = () => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error(error);
  }
};

export { storeData, retrieveData, removeData, clearData };

