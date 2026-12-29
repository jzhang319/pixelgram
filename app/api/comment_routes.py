from flask import Blueprint, request
from app.models import Photo, db, User, Comment, Reaction
from sqlalchemy import inspect
from sqlalchemy.orm import joinedload
from app.forms import EditPhotoForm, AddPhotoForm, EditCommentForm, AddCommentForm


from flask_login import current_user, login_user, logout_user, login_required

comment_routes = Blueprint('comments', __name__)


def validation_errors_to_error_messages(validation_errors):
    """
    Simple function that turns the WTForms validation errors into a simple list
    """
    errorMessages = []
    for field in validation_errors:
        for error in validation_errors[field]:
            errorMessages.append(f'{field} : {error}')
    return errorMessages


@comment_routes.route('/<int:photoId>', methods=['GET'])
# @login_required
def get_all_comments_with_id(photoId):
    comments = Comment.query.filter_by(photo_id=photoId).all()
    # print(comments, ' <----- comments from backend')
    return {'comments': [comment.to_dict() for comment in comments]}


@comment_routes.route('/<int:photoId>', methods=['POST'])
@login_required
def add_comment(photoId):
    form = AddCommentForm()
    form['csrf_token'].data = request.cookies['csrf_token']
    if form.validate_on_submit():
        if db.session.get(Photo, photoId) is None:
            return {'errors': ['Photo not found']}, 404
        new_comment = Comment(
            comment=form.data['comment'], user_id=current_user.id, photo_id=photoId
        )
        db.session.add(new_comment)
        db.session.commit()
        return new_comment.to_dict()
    return {'errors': validation_errors_to_error_messages(form.errors)}, 400


@ comment_routes.route('/<int:commentId>', methods=['DELETE'])
@ login_required
def delete_comment(commentId):
    del_comment = db.session.get(Comment, commentId)
    if del_comment is None:
        return {'errors': ['Comment not found']}, 404
    if del_comment.user_id != current_user.id:
        return {'errors': ['You are not the author of this comment']}, 403
    db.session.delete(del_comment)
    db.session.commit()
    return {'message': 'Comment deleted'}


@ comment_routes.route('/<int:commentId>', methods=['PUT'])
@ login_required
def update_comment(commentId):
    form = EditCommentForm()
    form['csrf_token'].data = request.cookies['csrf_token']
    if form.validate_on_submit():
        comment = db.session.get(Comment, commentId)
        if comment is None:
            return {'errors': ['Comment not found']}, 404
        if comment.user_id != current_user.id:
            return {'errors': ['You are not the author of this comment']}, 403
        comment.comment = form.data['comment']
        db.session.commit()
        return comment.to_dict()
    return {'errors': validation_errors_to_error_messages(form.errors)}, 400


@comment_routes.route('/', methods=['GET'])
def get_all_comments_no_id():
    all_comments = Comment.query.all()
    return {'comments': [comment.to_dict() for comment in all_comments]}
