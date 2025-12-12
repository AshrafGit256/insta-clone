import React, { useState } from 'react';
import Post from './Post';

function PostList({ posts, onLike, onAddComment }) {
  if (posts.length === 0) {
    return (
      <div className="no-posts">
        <p>No posts yet. Be the first to post!</p>
      </div>
    );
  }

  return (
    <div className="post-list">
      {posts.map(post => (
        <Post
          key={post.id}
          post={post}
          onLike={onLike}
          onAddComment={onAddComment}
        />
      ))}
    </div>
  );
}

export default PostList;