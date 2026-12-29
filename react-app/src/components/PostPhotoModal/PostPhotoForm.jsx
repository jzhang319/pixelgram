import React, { useEffect, useRef, useState } from "react";
import "./PostPhotoModal.css";
import { useDispatch } from "react-redux";
import { useHistory } from "react-router-dom";
import * as photoActions from "../../store/photo";
import * as sessionActions from "../../store/session";
import { useModal } from "../../context/Modal";

// Opens the link the same way the feed does, so a link that is not an image
// stops here instead of becoming a post with a broken picture.
const opensAsImage = (url) =>
  new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), 15000);
    const finish = (result) => {
      clearTimeout(timer);
      resolve(result);
    };
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url;
  });

function PostPhotoForm() {
  const dispatch = useDispatch();
  const history = useHistory();
  const { closeModal } = useModal();

  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  const [errors, setErrors] = useState([]);
  const [isPosting, setIsPosting] = useState(false);

  // closing the window while the link is checked cancels the post
  const isOpen = useRef(true);
  useEffect(() => () => {
    isOpen.current = false;
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPosting) return;
    setErrors([]);

    const link = url.trim();
    if (!/^https?:\/\//i.test(link)) {
      setErrors(["Enter a full image link that starts with http:// or https://."]);
      return;
    }

    setIsPosting(true);
    try {
      if (!(await opensAsImage(link))) {
        setErrors(["This link does not open an image. Use a link to the image file."]);
        return;
      }
      if (!isOpen.current) return;
      const data = await dispatch(
        photoActions.addThePhoto({ url: link, caption })
      );
      if (data.errors) {
        setErrors(data.errors);
        return;
      }
    } catch {
      setErrors(["Could not reach the server. Try again."]);
      return;
    } finally {
      if (isOpen.current) setIsPosting(false);
    }

    history.push("/");
    closeModal();
    // refreshes the number of posts in the profile menu
    dispatch(sessionActions.authenticate());
  };

  return (
    <form className="post-form-container" onSubmit={handleSubmit}>
      {/* <div className="login_logo">
        <h1 className="login_pixel">Pixel</h1>
        <h1 className="login_gram">
          <em>gram</em>
        </h1>
      </div> */}
      {/* <img
        className="logo"
        src="https://cdn.discordapp.com/attachments/885032629299212308/1078464745935482910/687474703a2f2f7265732e636c6f7564696e6172792e636f6d2f616e6e616f682f696d6167652f75706c6f61642f635f63726f702c685f3337352c775f3936352c785f34352f76313531323136373130302f4c6f676f6d616b725f3264746e65305f6668756574692e706e67.png"
        alt="logo"
      /> */}
      <div className="post-form-elements">
        {/* <div className="login_logo">
          <h1 className="login_pixel">Pixel</h1>
          <h1 className="login_gram">
            <em>gram</em>
          </h1>
        </div> */}
        <h2 className="post-form-h2">Post a Photo</h2>
        <div className="err-container">
          <ul>
            {errors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
        <div className="login-inputs">
          <label className="post-form-label">
            URL
            <input
              type="text"
              value={url}
              placeholder="enter URL here ..."
              onChange={(e) => setUrl(e.target.value)}
              required
            />
            <i className="fa-solid fa-image"></i>
          </label>
          <label className="post-form-label">
            Caption
            <input
              type="text"
              value={caption}
              placeholder="enter caption here..."
              onChange={(e) => setCaption(e.target.value)}
              required
            />
            <i className="fa-solid fa-message"></i>
          </label>
        </div>
        <div className="post-button-section">
          <button className="post-button" disabled={isPosting}>
            {isPosting ? "POSTING..." : "POST PHOTO"}
          </button>
        </div>
      </div>
    </form>
  );
}

export default PostPhotoForm;
