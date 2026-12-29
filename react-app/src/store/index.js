import { createStore, combineReducers, applyMiddleware, compose } from "redux";
import thunk from "redux-thunk";
import session from "./session";
import photoReducer from "./photo";
import commentReducer from "./comment";
import reactionReducer from "./reaction";
import followerReducer from "./follower";

const rootReducer = combineReducers({
  session,
  photo: photoReducer,
  comment: commentReducer,
  reaction: reactionReducer,
  follower: followerReducer,
});

let enhancer;

if (import.meta.env.PROD) {
  enhancer = applyMiddleware(thunk);
} else {
  const { default: logger } = await import("redux-logger");
  const composeEnhancers =
    window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
  enhancer = composeEnhancers(applyMiddleware(thunk, logger));
}

const configureStore = (preloadedState) => {
  return createStore(rootReducer, preloadedState, enhancer);
};

export default configureStore;
