import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

export default function Blog() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', tags: [] })
  const [tagInput, setTagInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [commenting, setCommenting] = useState(null)
  const [comment, setComment] = useState('')

  useEffect(() => { fetchPosts() }, [])

  const fetchPosts = async () => {
    try {
      const { data } = await api.get('/blog')
      setPosts(data)
    } catch {
      toast.error('Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) {
      setForm({ ...form, tags: [...form.tags, t] })
      setTagInput('')
    }
  }

  const submitPost = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.post('/blog', form)
      setPosts((prev) => [data, ...prev])
      setForm({ title: '', content: '', tags: [] })
      setShowForm(false)
      toast.success('Post submitted for approval!')
    } catch {
      toast.error('Failed to submit post')
    } finally {
      setSubmitting(false)
    }
  }

  const like = async (postId) => {
    try {
      await api.post(`/blog/${postId}/like`)
      fetchPosts()
    } catch {
      toast.error('Action failed')
    }
  }

  const addComment = async (postId) => {
    if (!comment.trim()) return
    try {
      await api.post(`/blog/${postId}/comments`, { text: comment })
      setComment('')
      setCommenting(null)
      fetchPosts()
      toast.success('Comment added!')
    } catch {
      toast.error('Failed to add comment')
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Blog</h2>
          <p className="text-gray-500 text-sm mt-1">Share your internship experiences</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Write a Post'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 border-indigo-200">
          <h3 className="font-semibold text-gray-900 mb-4">New Blog Post</h3>
          <form onSubmit={submitPost} className="space-y-4">
            <div>
              <label className="label">Title</label>
              <input name="title" value={form.title} onChange={handle} required className="input" placeholder="Give your post a catchy title" />
            </div>
            <div>
              <label className="label">Content</label>
              <textarea name="content" value={form.content} onChange={handle} required rows={6} className="input resize-none" placeholder="Share your experience, insights, and learnings…" />
            </div>
            <div>
              <label className="label">Tags</label>
              <div className="flex gap-2">
                <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} className="input" placeholder="Add tags" />
                <button type="button" onClick={addTag} className="btn-secondary flex-shrink-0">Add</button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.tags.map((t) => (
                    <span key={t} className="badge-blue flex items-center gap-1">
                      #{t}
                      <button type="button" onClick={() => setForm({ ...form, tags: form.tags.filter((x) => x !== t) })} className="ml-1 text-blue-600 hover:text-blue-800">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting…' : 'Submit Post'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="card h-32 animate-pulse bg-gray-100" />)}</div>
      ) : posts.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">No blog posts yet. Be the first to share!</div>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <div key={post._id} className="card">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-xl font-semibold text-gray-900">{post.title}</h3>
                {post.status === 'approved'
                  ? <span className="badge-green flex-shrink-0">Approved</span>
                  : <span className="badge-yellow flex-shrink-0">Pending</span>
                }
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
                <span className="font-medium text-gray-700">{post.author?.name || 'Unknown'}</span>
                <span>·</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">{post.content}</p>

              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {post.tags.map((t) => <span key={t} className="badge-blue text-xs">#{t}</span>)}
                </div>
              )}

              <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <button onClick={() => like(post._id)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors">
                  ❤ <span>{post.likes?.length || 0}</span>
                </button>
                <button onClick={() => setCommenting(commenting === post._id ? null : post._id)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-500 transition-colors">
                  💬 <span>{post.comments?.length || 0} comments</span>
                </button>
              </div>

              {/* Comments */}
              {post.comments?.length > 0 && (
                <div className="mt-4 space-y-2">
                  {post.comments.map((c, i) => (
                    <div key={i} className="flex gap-2 text-sm">
                      <span className="font-medium text-gray-800">{c.author?.name || 'User'}:</span>
                      <span className="text-gray-600">{c.text}</span>
                    </div>
                  ))}
                </div>
              )}

              {commenting === post._id && (
                <div className="mt-3 flex gap-2">
                  <input value={comment} onChange={(e) => setComment(e.target.value)} className="input text-sm" placeholder="Write a comment…" onKeyDown={(e) => e.key === 'Enter' && addComment(post._id)} />
                  <button onClick={() => addComment(post._id)} className="btn-primary py-1.5 text-xs flex-shrink-0">Post</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
