import React, { useState, useEffect, useRef } from 'react';
import * as LucideIcons from 'lucide-react';
import { Heart, Share2, X, Link, Check } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface CommunityPost {
  id: string;
  merchantId: string;
  authorName: string;
  authorAvatar: string;
  title?: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  sharesCount: number;
  createdAt: Date;
}

interface StorefrontFeedProps {
  merchant: any;
  latestProducts: any[];
  onBuyNow: (p: any) => void;
  loadingCheckout: string | null;
  isLoggedIn?: boolean;
  onRequireAuth?: () => void;
}

export function StorefrontFeed({ merchant, latestProducts, onBuyNow, loadingCheckout, isLoggedIn, onRequireAuth }: StorefrontFeedProps) {
  const t = useTranslations('Storefront.feed');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Post detail view
  const [detailPost, setDetailPost] = useState<CommunityPost | null>(null);

  // Share modal
  const [sharePost, setSharePost] = useState<CommunityPost | null>(null);
  const [copied, setCopied] = useState(false);

  const { locale } = useParams();

  const config = merchant?.storePage?.config || merchant?.config || {};
  const merchantInfo = {
    name: config?.content?.nav?.storeName || merchant?.storeName || merchant?.title || merchant?.name || 'Official Store',
    avatar: merchant?.avatarUrl || config?.theme?.avatarImage || merchant?.logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
  };

  useEffect(() => {
    const stored = localStorage.getItem('solifyn_liked_posts');
    if (stored) setLikedPosts(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem('solifyn_liked_posts', JSON.stringify(likedPosts));
  }, [likedPosts]);

  useEffect(() => {
    if (merchant?.communityPosts) {
      const mappedPosts = merchant.communityPosts.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt)
      }));
      setPosts(mappedPosts);
    }
  }, [merchant?.communityPosts]);

  useEffect(() => {
    const handleOutsideClick = () => {
      if (activeDropdownId) setActiveDropdownId(null);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [activeDropdownId]);

  // Open detail from URL param on load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const postId = url.searchParams.get('post');
    if (postId && posts.length > 0) {
      const found = posts.find(p => p.id === postId);
      if (found) setDetailPost(found);
    }
  }, [posts]);

  const getPostShareUrl = (post: CommunityPost) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}?tab=community&post=${post.id}`;
  };

  const handleInteraction = async (id: string, type: 'like' | 'share' | 'unlike') => {
    setPosts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          likesCount: type === 'like' ? p.likesCount + 1 : (type === 'unlike' ? Math.max(0, p.likesCount - 1) : p.likesCount),
          sharesCount: type === 'share' ? (p.sharesCount || 0) + 1 : p.sharesCount
        };
      }
      return p;
    }));

    if (type === 'like') setLikedPosts(prev => [...prev, id]);
    else if (type === 'unlike') setLikedPosts(prev => prev.filter(pId => pId !== id));

    try {
      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
      await fetch(`${apiUrl}/community/posts/${id}/${type}`, { method: 'PATCH' });
    } catch (e) {
      console.error(`Failed to ${type} post:`, e);
    }
  };

  const handleReportPost = async (postId: string) => {
    if (!isLoggedIn) {
      toast.error(t('loginToReport'));
      if (onRequireAuth) onRequireAuth();
      return;
    }
    try {
      const token = localStorage.getItem('customer_token');
      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
      const res = await fetch(`${apiUrl}/community/posts/${postId}/report`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (res.ok) toast.success(t('reportSuccess'));
      else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.message || t('reportFail'));
      }
    } catch (e) {
      toast.error(t('reportError'));
    }
  };

  const handleCopyShareLink = async (post: CommunityPost) => {
    const url = getPostShareUrl(post);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('copyFail'));
    }
  };

  const scrollCarousel = (direction: 'next' | 'prev') => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    container.scrollBy({ left: direction === 'next' ? container.clientWidth : -container.clientWidth, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;
    const handleScroll = () => {
      setCarouselIndex(Math.round(container.scrollLeft / container.clientWidth));
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const renderPostCard = (post: CommunityPost, isDetail = false) => (
    <div key={post.id} className={`${isDetail ? '' : 'px-5 py-4 rounded-xl border border-zinc-200 dark:border-zinc-800 transition-all group relative bg-white dark:bg-zinc-950'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
            <img src={merchantInfo.avatar} className="w-full h-full object-cover" />
          </div>
          <div className="text-left">
            <h4 className="text-sm text-zinc-900 dark:text-zinc-200">{merchantInfo.name}</h4>
            <p className="text-zinc-500 mt-1 text-xs">{new Date(post.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {!isDetail && (
          <div className="absolute top-5 right-5">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActiveDropdownId(activeDropdownId === post.id ? null : post.id); }}
              className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 transition-colors cursor-pointer select-none"
            >
              <LucideIcons.MoreVertical className="w-4.5 h-4.5" />
            </button>
            {activeDropdownId === post.id && (
              <div className="absolute right-0 mt-1 min-w-32 w-fit bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl p-1 z-20">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleReportPost(post.id); setActiveDropdownId(null); }}
                  className="w-full rounded-md text-left px-3 py-2 text-xs text-red-650 dark:text-red-400 hover:bg-red-50/50 dark:hover:bg-red-500/5 transition-colors flex items-center gap-1.5 font-medium cursor-pointer whitespace-nowrap"
                >
                  <LucideIcons.Flag className="w-4 h-4" />
                  {t('reportPost')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2 text-left mt-4">
        {post.title && (
          <h3
            className={`${isDetail ? 'text-xl' : 'text-lg cursor-pointer hover:text-zinc-700 dark:hover:text-zinc-300'} text-zinc-900 dark:text-zinc-200 tracking-tight`}
            onClick={isDetail ? undefined : () => setDetailPost(post)}
          >
            {post.title}
          </h3>
        )}
        <div className="relative">
          <div
            className={`prose dark:prose-invert max-w-none text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 prose-p:my-1 prose-a:text-blue-500 hover:prose-a:underline ${!isDetail ? 'line-clamp-4' : ''}`}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
          {!isDetail && post.content && post.content.length > 250 && (
            <button
              type="button"
              onClick={() => setDetailPost(post)}
              className="text-zinc-900 dark:text-zinc-200 mt-2 hover:underline font-semibold text-xs cursor-pointer flex items-center gap-1"
            >
              <span>{t('viewPost') || 'View'}</span>
              <LucideIcons.ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {post.imageUrl && (
        <div className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 max-h-96 mt-4">
          <img src={post.imageUrl} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="flex items-center gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 mt-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isLoggedIn) { toast.error(t('loginToLike')); if (onRequireAuth) onRequireAuth(); return; }
            handleInteraction(post.id, likedPosts.includes(post.id) ? 'unlike' : 'like');
          }}
          className={`flex items-center gap-1.5 transition-colors cursor-pointer ${likedPosts.includes(post.id) ? 'text-pink-500' : 'hover:text-zinc-900 dark:hover:text-zinc-200'}`}
        >
          <Heart className={`w-5 h-5 ${likedPosts.includes(post.id) ? 'fill-current' : ''}`} />
          <span>{post.likesCount || 0}</span>
        </button>

        {/* Share button — opens modal */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSharePost(post);
            setCopied(false);
          }}
          className="flex items-center gap-1.5 ml-auto hover:text-zinc-900 dark:hover:text-zinc-200 cursor-pointer transition-colors"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12">
      {/* Latest Products Preview */}
      {latestProducts.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-zinc-900 dark:text-zinc-200 tracking-tight">{t('latestFromStore')}</h3>
          </div>
          <div className="relative group/carousel">
            <div className="absolute top-1/2 left-2 -translate-y-1/2 z-20 sm:hidden">
              <button onClick={() => scrollCarousel('prev')} disabled={carouselIndex === 0} className="p-3 rounded-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl text-zinc-900 dark:text-zinc-200 disabled:opacity-0 transition-all active:scale-90">
                <LucideIcons.ChevronLeft className="w-5 h-5" />
              </button>
            </div>
            <div className="absolute top-1/2 right-2 -translate-y-1/2 z-20 sm:hidden">
              <button onClick={() => scrollCarousel('next')} disabled={carouselIndex === latestProducts.length - 1} className="p-3 rounded-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl text-zinc-900 dark:text-zinc-200 disabled:opacity-0 transition-all active:scale-90">
                <LucideIcons.ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div ref={carouselRef} className="flex sm:grid sm:grid-cols-3 gap-6 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-hide pb-4 sm:pb-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {latestProducts.map((product) => (
                <div key={product.id} className="w-full shrink-0 sm:shrink snap-center px-0.5">
                  <ProductCard product={product} onBuyNow={onBuyNow} loading={loadingCheckout === product.id} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Posts Feed */}
      <div className="max-w-5xl mx-auto space-y-6">
        {posts.map((post) => renderPostCard(post))}
      </div>

      {/* Post Detail Modal */}
      {detailPost && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setDetailPost(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-200 text-sm">{t('postDetail') || 'Post'}</h2>

            </div>
            {/* Modal body */}
            <div className="overflow-y-auto flex-1 p-6">
              {renderPostCard(detailPost, true)}
            </div>
          </div>
        </div>
      )}      {/* Share Modal */}
      {sharePost && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setSharePost(null)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 ">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-zinc-100 dark:bg-zinc-900 rounded-md text-zinc-700 dark:text-zinc-300">
                  <Share2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-zinc-900 dark:text-zinc-200 text-sm">{t('sharePost') || 'Share Post'}</h3>
              </div>

            </div>

            {sharePost.title && (
              <p className="text-zinc-500 dark:text-zinc-400 line-clamp-2 bg-zinc-50 dark:bg-zinc-900/40 py-2 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 font-medium">
                {sharePost.title}
              </p>
            )}

            <div className="space-y-1.5">
              <label className="text-zinc-400 dark:text-zinc-500 ">{t('copyLink') || 'Copy Link'}</label>
              <div className="relative mt-2 flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 p-1.5 pl-3 focus-within:border-zinc-400 dark:focus-within:border-zinc-700 transition-all">
                <Link className="w-3.5 h-3.5 text-zinc-400 shrink-0 mr-2" />
                <span className="flex-1 text-xs text-zinc-650 dark:text-zinc-500 truncate font-mono select-all">
                  {getPostShareUrl(sharePost)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyShareLink(sharePost)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${copied
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:opacity-90 active:scale-[0.97]'
                    }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    </>
                  ) : (
                    <>
                      <LucideIcons.Copy className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
