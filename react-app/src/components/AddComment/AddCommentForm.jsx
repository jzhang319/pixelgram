import React, { useState } from 'react'
import { useDispatch } from 'react-redux';
import * as commentActions from '../../store/comment'


function AddCommentForm({ photo }) {
  const dispatch = useDispatch();
  const [newComment, setNewComment] = useState('')

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (newComment.trim() === "") {
          return alert("Please enter a comment");
        }
        setNewComment("");
        const data = await dispatch(
          commentActions.addTheComment({
            comment: newComment,
            photo_id: photo.id,
          })
        );
        if (data.errors) {
          setNewComment(newComment);
          alert(data.errors.join("\n"));
        }
      }}
      className="add-comment-form"
    >
      <div className="input-comment-bar-container">
        {/* {(photoId = photo.id)} */}
        <input
          className="input-comment-bar"
          type="text"
          placeholder="Add a comment ..."
          value={newComment}
          onChange={(e) => {
            setNewComment(e.target.value);
          }}
        />
      </div>
      <div>
        <button type="submit">Add Comment</button>
      </div>
    </form>
  );
}

export default AddCommentForm
