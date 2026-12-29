from flask_wtf import FlaskForm
from wtforms import StringField, URLField
from wtforms.validators import DataRequired, Email, Length, ValidationError
from app.models import User


def user_exists(form, field):
    # Checking if user exists
    email = field.data
    user = User.query.filter(User.email == email).first()
    if user:
        raise ValidationError('Email address is already in use.')


def username_exists(form, field):
    # Checking if username is already in use
    username = field.data
    user = User.query.filter(User.username == username).first()
    if user:
        raise ValidationError('Username is already in use.')


def valid_picture(form, field):
    # checks if the picture is in correct format
    picture_url = field.data
    if picture_url:
        if not picture_url.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tif', '.tiff')):
            raise ValidationError("Not a valid image.")


class SignUpForm(FlaskForm):
    username = StringField(
        'username', validators=[
            DataRequired(), Length(max=40), username_exists])
    profile_url = StringField('profile_url', validators=[
        Length(max=500), valid_picture])
    email = StringField('email', validators=[
                        DataRequired(), Length(max=255), user_exists])
    password = StringField('password', validators=[DataRequired()])
