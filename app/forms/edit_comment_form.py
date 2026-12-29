from flask_wtf import FlaskForm
from wtforms import StringField, RadioField, HiddenField, TextAreaField
from wtforms.validators import DataRequired, Length
from app.models import Comment


class EditCommentForm(FlaskForm):
    comment = TextAreaField('Comment', validators=[
        DataRequired('Enter a comment.'),
        Length(max=255, message='The comment is too long. The limit is 255 characters.')])
