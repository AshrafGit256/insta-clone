import React, { useState } from 'react';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

function Post({ post, onLike, onAddComment }) {
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(post.id, newComment);
      setNewComment('');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="post">
      <div className="post-header">
        <div className="user-info">
          <div className="avatar">👤</div>
          <div className="username">User</div>
        </div>
        <div className="post-time">{formatDate(post.created_at)}</div>
      </div>
      
      {post.caption && (
        <div className="post-caption">
          <p>{post.caption}</p>
        </div>
      )}
      
      {post.image_url && (
        <div className="post-image">
          <img 
            src={`${API_BASE_URL}${post.image_url}`} 
            alt="Post" 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/600x400?text=Image+Not+Found';
            }}
          />
        </div>
      )}
      
      <div className="post-actions">
        <button 
          className="like-btn"
          onClick={() => onLike(post.id)}
        >
          ❤️ {post.likes} Likes
        </button>
        <button 
          className="comment-btn"
          onClick={() => setShowComments(!showComments)}
        >
          💬 {post.comments.length} Comments
        </button>
      </div>
      
      {showComments && (
        <div className="comments-section">
          <div className="comments-list">
            {post.comments.length > 0 ? (
              post.comments.map(comment => (
                <div key={comment.id} className="comment">
                  <div className="comment-text">{comment.text}</div>
                  <div className="comment-time">
                    {formatDate(comment.created_at)}
                  </div>
                </div>
              ))
            ) : (
              <p className="no-comments">No comments yet</p>
            )}
          </div>
          
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
            />
            <button type="submit">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Post;