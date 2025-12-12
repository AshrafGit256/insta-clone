import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

function PostForm({ onPostCreated }) {
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !image) return;

    setIsUploading(true);
    
    const formData = new FormData();
    formData.append('caption', caption);
    if (image) {
      formData.append('image', image);
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/api/posts`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      onPostCreated(response.data);
      setCaption('');
      setImage(null);
      setPreview('');
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="post-form">
      <h2>Create New Post</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="What's on your mind?"
            rows="3"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="image-upload" className="image-upload-label">
            {preview ? 'Change Image' : 'Choose Image (optional)'}
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="image-input"
          />
        </div>
        
        {preview && (
          <div className="image-preview">
            <img src={preview} alt="Preview" />
          </div>
        )}
        
        <button 
          type="submit" 
          disabled={isUploading || (!caption.trim() && !image)}
          className="submit-btn"
        >
          {isUploading ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  );
}

export default PostForm;