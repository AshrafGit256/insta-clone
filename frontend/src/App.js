import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PostForm from './components/PostForm';
import PostList from './components/PostList';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

function App() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts]);
  };

  const handleLike = async (postId) => {
    try {
      await axios.post(`${API_BASE_URL}/api/posts/${postId}/like`);
      fetchPosts(); // Refresh posts
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleAddComment = async (postId, comment) => {
    try {
      await axios.post(`${API_BASE_URL}/api/posts/${postId}/comment`, {
        comment
      });
      fetchPosts(); // Refresh posts
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>InstaClone</h1>
      </header>
      <main className="app-main">
        <div className="container">
          <PostForm onPostCreated={handlePostCreated} />
          <PostList 
            posts={posts} 
            onLike={handleLike}
            onAddComment={handleAddComment}
          />
        </div>
      </main>
      <footer className="app-footer">
        <p>Simple Instagram Clone - Built with React & Flask</p>
      </footer>
    </div>
  );
}

export default App;