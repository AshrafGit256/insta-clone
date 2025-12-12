from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
from datetime import datetime
from PIL import Image
import uuid

app = Flask(__name__)
CORS(app)

# Configuration
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif'}

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# In-memory storage (for simplicity, use a database in production)
posts = []
post_id_counter = 1

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def resize_image(image_path, max_size=(1080, 1080)):
    """Resize image while maintaining aspect ratio"""
    try:
        img = Image.open(image_path)
        img.thumbnail(max_size, Image.Resampling.LANCZOS)
        img.save(image_path)
    except Exception as e:
        print(f"Error resizing image: {e}")

@app.route('/api/posts', methods=['GET'])
def get_posts():
    """Get all posts"""
    return jsonify(posts[::-1])  # Return newest first

@app.route('/api/posts', methods=['POST'])
def create_post():
    """Create a new post"""
    global post_id_counter
    
    try:
        data = request.form
        caption = data.get('caption', '')
        
        # Handle image upload
        image_url = None
        if 'image' in request.files:
            file = request.files['image']
            if file and file.filename and allowed_file(file.filename):
                # Generate unique filename
                filename = str(uuid.uuid4()) + os.path.splitext(file.filename)[1]
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                file.save(filepath)
                
                # Resize image
                resize_image(filepath)
                
                image_url = f"/api/uploads/{filename}"
        
        # Create post object
        post = {
            'id': post_id_counter,
            'caption': caption,
            'image_url': image_url,
            'created_at': datetime.now().isoformat(),
            'likes': 0,
            'comments': []
        }
        
        posts.append(post)
        post_id_counter += 1
        
        return jsonify(post), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/posts/<int:post_id>/like', methods=['POST'])
def like_post(post_id):
    """Like a post"""
    for post in posts:
        if post['id'] == post_id:
            post['likes'] += 1
            return jsonify(post)
    return jsonify({'error': 'Post not found'}), 404

@app.route('/api/posts/<int:post_id>/comment', methods=['POST'])
def add_comment(post_id):
    """Add a comment to a post"""
    data = request.json
    comment = data.get('comment', '').strip()
    
    if not comment:
        return jsonify({'error': 'Comment cannot be empty'}), 400
    
    for post in posts:
        if post['id'] == post_id:
            comment_obj = {
                'id': len(post['comments']) + 1,
                'text': comment,
                'created_at': datetime.now().isoformat()
            }
            post['comments'].append(comment_obj)
            return jsonify(comment_obj), 201
    
    return jsonify({'error': 'Post not found'}), 404

@app.route('/api/uploads/<filename>')
def uploaded_file(filename):
    """Serve uploaded files"""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/health')
def health_check():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)