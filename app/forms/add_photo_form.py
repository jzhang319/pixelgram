from urllib.parse import urlsplit

from flask_wtf import FlaskForm
from wtforms import StringField, TextAreaField
from wtforms.validators import DataRequired, Length, ValidationError


def strip_text(value):
    return '' if value is None else str(value).strip()


def valid_link(form, field):
    """
    Checks the shape of the link only. The page loads the image before it
    sends the form, so a link to something that is not an image stops there.
    The server must not open links that users supply.
    """
    url = field.data
    if not url:
        # post_photo decides if an empty link is an error, because an
        # uploaded file can take its place
        return
    try:
        parts = urlsplit(url)
        is_link = parts.scheme in ('http', 'https') and bool(parts.hostname)
    except ValueError:
        is_link = False
    if not is_link or any(char.isspace() for char in url):
        raise ValidationError(
            'Enter a full image link that starts with http:// or https://.')


class AddPhotoForm(FlaskForm):
    # max lengths match the columns of the photos table
    url = StringField('url', filters=[strip_text], validators=[
        valid_link,
        Length(max=255, message='The link is too long. The limit is 255 characters.')])
    caption = TextAreaField('Caption', validators=[
        DataRequired('Enter a caption.'),
        Length(max=2000, message='The caption is too long. The limit is 2000 characters.')])
