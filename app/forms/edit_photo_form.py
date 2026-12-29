from flask_wtf import FlaskForm
from wtforms import StringField, RadioField, HiddenField, TextAreaField
from wtforms.validators import DataRequired, Length
from app.models import Photo


class EditPhotoForm(FlaskForm):
    caption = TextAreaField('Caption', validators=[
        DataRequired('Enter a caption.'),
        Length(max=2000, message='The caption is too long. The limit is 2000 characters.')])
