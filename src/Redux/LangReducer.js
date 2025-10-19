const initialState = {
  language: localStorage.getItem('language') || "en", // Default language
  toggle: true, // Additional toggle state if needed
};

// Action Types
const SET_LANGUAGE = "SET_LANGUAGE";
const SET_TOGGLE = "SET_TOGGLE";

// Action Creators
export const setLanguage = (value) => ({ type: SET_LANGUAGE, payload: value });
export const setToggle = (value) => ({ type: SET_TOGGLE, payload: value });

// Reducer
const LanguageReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_LANGUAGE:
      return { ...state, language: action.payload };
    case SET_TOGGLE:
      return { ...state, toggle: action.payload };
    default:
      return state;
  }
};

export default LanguageReducer;
