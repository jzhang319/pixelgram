import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useModal } from "../../context/Modal";
import * as photoActions from "../../store/photo";
import "./EditPhotoFormModal.css";


function EditPhotoForm() {
  // const { photoId } = useParams();
  const dispatch = useDispatch();

  const photo = useSelector((state) => state.photo);
  // console.log(photo, " <---- inside edit form");

  const [caption, setCaption] = useState(photo.caption);
  const [errors, setErrors] = useState([]);
  const { closeModal } = useModal();


  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = await dispatch(
      photoActions.editThePhoto({
        id: photo.id,
        caption: caption,
      })
    );
    if (data.errors) {
      setErrors(data.errors);
      return;
    }
    closeModal();
  };

  return (
    <form className="edit-photo-form" onSubmit={handleSubmit}>
      {errors.length > 0 && (
        <div>
          The following errors were found:
          <ul>
            {errors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="update-form-elements">
        <div className="detailphoto-img-box">
          <img className="img-itself" src={photo.url} alt={photo.caption} />
        </div>
        <label>Update Caption</label>
        <input
          type="text"
          value={caption}
          size="47"
          onChange={(e) => setCaption(e.target.value)}
        />
        <div className="update-button-container">
          <button className="update-btn" type="submit">
            Apply
          </button>
        </div>
      </div>
    </form>
  );
}

export default EditPhotoForm;
