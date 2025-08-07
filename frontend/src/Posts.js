import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Posts.css';

function Posts() {
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [newPost, setNewPost] = useState({ title: '', content: '', tags: '', category: 'General' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ category: '', search: '' });
  const [deletingPost, setDeletingPost] = useState(null);
  const [updatingPost, setUpdatingPost] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);
    fetchPosts();
  }, [currentPage, filters]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...filters
      });
      
      const response = await axios.get(`http://localhost:5000/api/posts?${params}`);
      setPosts(response.data.posts);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      setMessage('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setMessage('Logged out successfully');
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim() || !newPost.content.trim()) {
      setMessage('Title and content are required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const postData = {
        ...newPost,
        tags: newPost.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };

      await axios.post('http://localhost:5000/api/posts', postData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNewPost({ title: '', content: '', tags: '', category: 'General' });
      setShowCreateForm(false);
      setMessage('Post created successfully!');
      fetchPosts();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to create post');
    }
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editingPost.title.trim() || !editingPost.content.trim()) {
      setMessage('Title and content are required');
      return;
    }

    try {
      setUpdatingPost(editingPost._id);
      const token = localStorage.getItem('token');
      // Only send fields the backend expects
      const postData = {
        title: editingPost.title,
        content: editingPost.content,
        tags: Array.isArray(editingPost.tags)
          ? editingPost.tags
          : editingPost.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        category: editingPost.category
      };

      await axios.put(`http://localhost:5000/api/posts/${editingPost._id}`, postData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setEditingPost(null);
      setMessage('Post updated successfully!');
      fetchPosts();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to update post');
    } finally {
      setUpdatingPost(null);
    }
  };

  const handleDeletePost = async (postId) => {
    const post = posts.find(p => p._id === postId);
    const postTitle = post ? post.title : 'this post';
    
    if (!window.confirm(`Are you sure you want to delete "${postTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setDeletingPost(postId);
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage(`Post "${postTitle}" deleted successfully!`);
      fetchPosts();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to delete post');
    } finally {
      setDeletingPost(null);
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/posts/${postId}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPosts();
    } catch (error) {
      setMessage('Failed to like post');
    }
  };

  const handleAddComment = async (postId, commentText) => {
    if (!commentText.trim()) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/posts/${postId}/comments`, 
        { text: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPosts();
    } catch (error) {
      setMessage('Failed to add comment');
    }
  };

  const handleAddReply = async (postId, commentId, replyText) => {
    if (!replyText.trim()) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/posts/${postId}/comments/${commentId}/replies`, 
        { text: replyText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPosts();
    } catch (error) {
      setMessage('Failed to add reply');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && posts.length === 0) {
    return <div className="loading">Loading posts...</div>;
  }

  return (
    <div className="posts-container">
      <header className="header">
        <div className="header-content">
          <h1>BlogNest</h1>
          <div className="header-actions">
            {currentUser ? (
              <>
                <span className="user-info">Welcome, {currentUser.username}!</span>
                <button onClick={() => setShowCreateForm(true)} className="btn btn-primary">
                  Create Post
                </button>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </>
            ) : (
              <div className="auth-links">
                <Link to="/login" className="btn btn-primary">Login</Link>
                <Link to="/register" className="btn btn-secondary">Register</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {message && (
        <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
          {message}
          <button onClick={() => setMessage('')} className="message-close">×</button>
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          placeholder="Search posts..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="search-input"
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="category-filter"
        >
          <option value="">All Categories</option>
          <option value="Technology">Technology</option>
          <option value="Lifestyle">Lifestyle</option>
          <option value="Travel">Travel</option>
          <option value="Food">Food</option>
          <option value="General">General</option>
        </select>
      </div>

      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create New Post</h2>
              <button onClick={() => setShowCreateForm(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleCreatePost} className="post-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="Enter post title"
                  required
                />
              </div>
              <div className="form-group">
                <label>Content</label>
                <textarea
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  placeholder="Write your post content..."
                  rows="6"
                  required
                />
              </div>
              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newPost.tags}
                  onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                  placeholder="tag1, tag2, tag3"
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newPost.category}
                  onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                >
                  <option value="General">General</option>
                  <option value="Technology">Technology</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Travel">Travel</option>
                  <option value="Food">Food</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Create Post</button>
                <button type="button" onClick={() => setShowCreateForm(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingPost && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Edit Post</h2>
              <button onClick={() => setEditingPost(null)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleUpdatePost} className="post-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={editingPost.title}
                  onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Content</label>
                <textarea
                  value={editingPost.content}
                  onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                  rows="6"
                  required
                />
              </div>
              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={editingPost.tags}
                  onChange={(e) => setEditingPost({ ...editingPost, tags: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={editingPost.category}
                  onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                >
                  <option value="General">General</option>
                  <option value="Technology">Technology</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="Travel">Travel</option>
                  <option value="Food">Food</option>
                </select>
              </div>
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={updatingPost === editingPost._id}
                >
                  {updatingPost === editingPost._id ? 'Updating...' : 'Update Post'}
                </button>
                <button type="button" onClick={() => setEditingPost(null)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="posts-grid">
        {posts.map(post => (
          <article key={post._id} className="post-card">
            <div className="post-header">
              <h2 className="post-title">{post.title}</h2>
              <div className="post-meta">
                <span className="author">By {post.author?.username || post.authorName}</span>
                <span className="date">{formatDate(post.createdAt)}</span>
                <span className="category">{post.category}</span>
              </div>
            </div>
            
            <div className="post-content">
              <p>{post.content.length > 200 ? `${post.content.substring(0, 200)}...` : post.content}</p>
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="post-tags">
                {post.tags.map((tag, index) => (
                  <span key={index} className="tag">{tag}</span>
                ))}
              </div>
            )}

            <div className="post-stats">
              <span className="views">{post.views} views</span>
              <span className="likes">{post.likes?.length || 0} likes</span>
              <span className="comments">{post.comments?.length || 0} comments</span>
            </div>

            <div className="post-actions">
              <button
                onClick={() => handleLikePost(post._id)}
                className={`btn btn-like ${post.likes?.includes(currentUser?._id) ? 'liked' : ''}`}
              >
                {post.likes?.includes(currentUser?._id) ? '❤️' : '🤍'} Like
              </button>
              {/* Show Edit/Delete if current user is the author (support both string and object for post.author) */}
              {currentUser && (
                (post.author === currentUser._id || post.author?._id === currentUser._id) && (
                  <>
                    <button
                      onClick={() => setEditingPost(post)}
                      className="btn btn-edit"
                      disabled={updatingPost === post._id}
                    >
                      {updatingPost === post._id ? 'Updating...' : 'Edit'}
                    </button>
                    <button
                      onClick={() => handleDeletePost(post._id)}
                      className="btn btn-delete"
                      disabled={deletingPost === post._id}
                    >
                      {deletingPost === post._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </>
                )
              )}
            </div>

            <div className="comments-section">
              <h3>Comments ({post.comments?.length || 0})</h3>
              
              {currentUser && (
                <div className="add-comment">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAddComment(post._id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="comment-input"
                  />
                </div>
              )}

              <div className="comments-list">
                {post.comments?.map((comment, index) => (
                  <div key={index} className="comment">
                    <div className="comment-header">
                      <span className="comment-author">{comment.authorName}</span>
                      <span className="comment-date">{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                    
                    {comment.replies?.length > 0 && (
                      <div className="replies">
                        {comment.replies.map((reply, replyIndex) => (
                          <div key={replyIndex} className="reply">
                            <div className="reply-header">
                              <span className="reply-author">{reply.authorName}</span>
                              <span className="reply-date">{formatDate(reply.createdAt)}</span>
                            </div>
                            <p className="reply-text">{reply.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {currentUser && (
                      <div className="add-reply">
                        <input
                          type="text"
                          placeholder="Reply to this comment..."
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleAddReply(post._id, comment._id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                          className="reply-input"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
          >
            Previous
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="btn btn-secondary"
          >
            Next
          </button>
        </div>
      )}

      {posts.length === 0 && !loading && (
        <div className="no-posts">
          <h2>No posts found</h2>
          <p>Be the first to create a post!</p>
          {currentUser && (
            <button onClick={() => setShowCreateForm(true)} className="btn btn-primary">
              Create Your First Post
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default Posts;