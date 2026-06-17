import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Heart, MessageCircle, Share2, Image, FileText, Video, Plus, X, Send, Filter } from 'lucide-react';
import { GlassCard, GradientButton, Badge, Input } from '../../components/ui/UIComponents';
import { announcementService, firestoreService, COLLECTIONS } from '../../services/firestore';
import toast from 'react-hot-toast';

const POST_TYPES = [
  { value: 'all', label: 'All Posts' },
  { value: 'announcement', label: 'Announcements' },
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Videos' },
  { value: 'pdf', label: 'Documents' },
  { value: 'rules', label: 'Gym Rules' },
  { value: 'schedule', label: 'Schedules' },
];

const TYPE_BADGE_VARIANT = {
  announcement: 'primary',
  image: 'info',
  video: 'accent',
  pdf: 'warning',
  rules: 'danger',
  schedule: 'success',
};

const TYPE_ICON = {
  announcement: Megaphone,
  image: Image,
  video: Video,
  pdf: FileText,
  rules: FileText,
  schedule: FileText,
};

function CreatePostModal({ isOpen, onClose, isAdmin }) {
  const { currentUser, userProfile } = useAuth();
  const [postType, setPostType] = useState('announcement');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setUploading(true);
    try {
      let fileUrl = null;
      if (file) {
        const path = `community/${postType}/${Date.now()}_${file.name}`;
        fileUrl = await firestoreService.uploadFile(file, path);
      }

      await announcementService.createAnnouncement({
        title: title.trim(),
        content: content.trim(),
        type: postType,
        fileUrl,
        fileName: file?.name || null,
        authorId: currentUser.uid,
        authorName: userProfile?.displayName || currentUser.displayName || 'Anonymous',
        authorRole: userProfile?.role || 'user',
        likes: [],
        comments: [],
      });

      toast.success('Post created!');
      setContent('');
      setTitle('');
      setFile(null);
      onClose();
    } catch (err) {
      toast.error('Failed to create post');
    }
    setUploading(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg glass-card p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Create Post</h2>
            <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[var(--text-secondary)] mb-1 block">Post Type</label>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {isAdmin && <option value="announcement">Announcement</option>}
                {isAdmin && <option value="rules">Gym Rules</option>}
                {isAdmin && <option value="schedule">Schedule</option>}
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="pdf">Document</option>
              </select>
            </div>

            {(isAdmin || postType === 'announcement') && (
              <Input
                label="Title"
                placeholder="Post title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Attach File (optional)</label>
              <input
                type="file"
                accept={postType === 'image' ? 'image/*' : postType === 'video' ? 'video/*' : postType === 'pdf' ? '.pdf,.doc,.docx' : '*/*'}
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-500 file:text-white hover:file:bg-primary-600"
              />
            </div>

            <GradientButton type="submit" className="w-full" disabled={uploading || !content.trim()}>
              {uploading ? 'Posting...' : 'Post'}
            </GradientButton>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function CommentSection({ postId, comments }) {
  const { currentUser, userProfile } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [showAll, setShowAll] = useState(false);

  const visibleComments = showAll ? comments : comments.slice(-3);

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      const updated = [
        ...comments,
        {
          id: Date.now().toString(),
          userId: currentUser.uid,
          authorName: userProfile?.displayName || currentUser.displayName || 'Anonymous',
          text: commentText.trim(),
          createdAt: new Date().toISOString(),
        },
      ];
      await announcementService.updateAnnouncement(postId, { comments: updated });
      setCommentText('');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  return (
    <div className="space-y-3">
      {comments.length > 3 && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="text-sm text-primary-500 hover:text-primary-400"
        >
          View all {comments.length} comments
        </button>
      )}

      {visibleComments.map((c) => (
        <div key={c.id} className="flex gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
            <span className="text-[10px] font-bold text-white">
              {(c.authorName || 'A').charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm">
              <span className="font-semibold text-[var(--text-primary)]">{c.authorName}</span>
              <span className="text-[var(--text-secondary)] ml-2">{c.text}</span>
            </p>
          </div>
        </div>
      ))}

      <div className="flex items-center gap-2 mt-2">
        <input
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
          placeholder="Write a comment..."
          className="flex-1 px-3 py-2 text-sm rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        <button
          onClick={handleAddComment}
          disabled={!commentText.trim()}
          className="p-2 rounded-lg text-primary-500 hover:bg-primary-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function PostCard({ post }) {
  const { currentUser } = useAuth();
  const [liked, setLiked] = useState(post.likes?.includes(currentUser?.uid));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);

  const toggleLike = async () => {
    if (!currentUser) return;
    const uid = currentUser.uid;
    let updatedLikes;
    if (liked) {
      updatedLikes = post.likes.filter((id) => id !== uid);
      setLikeCount((c) => c - 1);
    } else {
      updatedLikes = [...(post.likes || []), uid];
      setLikeCount((c) => c + 1);
    }
    setLiked(!liked);
    try {
      await announcementService.updateAnnouncement(post.id, { likes: updatedLikes });
    } catch {
      setLiked(liked);
      setLikeCount(post.likes?.length || 0);
    }
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  const TypeIcon = TYPE_ICON[post.type] || Megaphone;
  const badgeVariant = TYPE_BADGE_VARIANT[post.type] || 'primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
          <span className="text-sm font-bold text-white">
            {(post.authorName || 'A').charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-[var(--text-primary)] text-sm">{post.authorName}</span>
            {(post.authorRole === 'admin') && (
              <Badge variant="danger">Admin</Badge>
            )}
            <Badge variant={badgeVariant}>
              <TypeIcon className="h-3 w-3 mr-1 inline" />
              {post.type}
            </Badge>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{timeAgo(post.createdAt?.toDate?.() || post.createdAt)}</p>
        </div>
      </div>

      {post.title && (
        <h3 className="font-semibold text-[var(--text-primary)]">{post.title}</h3>
      )}

      <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{post.content}</p>

      {post.fileUrl && post.type === 'image' && (
        <img src={post.fileUrl} alt="" className="rounded-xl w-full max-h-96 object-cover" />
      )}

      {post.fileUrl && post.type === 'video' && (
        <video src={post.fileUrl} controls className="rounded-xl w-full max-h-96" />
      )}

      {post.fileUrl && post.type === 'pdf' && (
        <a
          href={post.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-primary-500 transition-colors"
        >
          <FileText className="h-5 w-5 text-primary-500" />
          <span className="text-sm text-[var(--text-primary)] truncate">{post.fileName || 'View Document'}</span>
        </a>
      )}

      <div className="flex items-center gap-6 pt-2 border-t border-[var(--border-color)]">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            liked ? 'text-red-500' : 'text-[var(--text-secondary)] hover:text-red-400'
          }`}
        >
          <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
          <span>{likeCount}</span>
        </motion.button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-primary-500 transition-colors"
        >
          <MessageCircle className="h-5 w-5" />
          <span>{post.comments?.length || 0}</span>
        </button>

        <button className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-primary-500 transition-colors">
          <Share2 className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 border-t border-[var(--border-color)]">
              <CommentSection postId={post.id} comments={post.comments || []} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Community() {
  const { currentUser, userProfile } = useAuth();
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const isAdmin = userProfile?.role === 'admin';

  useEffect(() => {
    const unsub = announcementService.subscribeToAnnouncements((data) => {
      const sorted = data.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return dateB - dateA;
      });
      setPosts(sorted);
    });
    return () => unsub();
  }, []);

  const filteredPosts = filter === 'all' ? posts : posts.filter((p) => p.type === filter);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
            <Megaphone className="inline h-8 w-8 mr-2 text-primary-500" />
            {t('community', 'Community')}
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">{t('communityDesc', 'Stay connected with gym updates and members')}</p>
        </div>
        <GradientButton onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2 inline" />
          {t('newPost', 'New Post')}
        </GradientButton>
      </motion.div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowFilter(!showFilter)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
            showFilter
              ? 'gradient-bg text-white'
              : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Filter className="h-4 w-4" />
          {t('filter', 'Filter')}
        </button>

        <AnimatePresence>
          {showFilter && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="flex items-center gap-1.5 overflow-hidden"
            >
              {POST_TYPES.map((pt) => (
                <button
                  key={pt.value}
                  onClick={() => setFilter(pt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                    filter === pt.value
                      ? 'gradient-bg text-white'
                      : 'bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <GlassCard hover={false}>
            <div className="text-center py-12">
              <Megaphone className="h-12 w-12 mx-auto text-[var(--text-secondary)] opacity-40" />
              <p className="mt-3 text-[var(--text-secondary)]">
                {filter === 'all' ? 'No posts yet. Be the first to share!' : 'No posts of this type yet.'}
              </p>
            </div>
          </GlassCard>
        ) : (
          filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>

      <CreatePostModal isOpen={showCreate} onClose={() => setShowCreate(false)} isAdmin={isAdmin} />
    </div>
  );
}