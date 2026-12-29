// Turns a failed response into a list of messages that a form can show.
// The server sends {errors: "text"} or {errors: ["field : text", ...]};
// a crash or a proxy error sends no JSON at all.
export const readErrors = async (response) => {
  if (response.status === 401) {
    return ["Your session ended. Log in and try again."];
  }
  let errors;
  try {
    errors = (await response.json()).errors;
  } catch {
    // not JSON
  }
  const list = [].concat(errors || []).map((error) => {
    // Flask-WTF tokens expire after an hour; every response sets a new one,
    // so a second try works.
    if (error.startsWith("csrf_token")) {
      return "This page was open for a long time. Try again.";
    }
    return error.replace(/^\w+ : /, "");
  });
  return list.length ? list : ["Something went wrong. Try again."];
};
