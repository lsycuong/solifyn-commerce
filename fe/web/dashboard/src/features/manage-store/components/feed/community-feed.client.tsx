"use client";

import { useState, useRef, useEffect } from "react";
import {
    ImageIcon, Trash2, Heart, Share2,
    ChevronRight, ChevronLeft, AlertCircle,
    MoreVertical
} from "lucide-react";
import { CommunityPost, StoreProduct } from "@/features/manage-store/types";
import { ProductCard } from "@/features/manage-store/components/store/product-card.client";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

interface CommunityFeedProps {
    posts: CommunityPost[];
    latestProducts: StoreProduct[];
    merchantInfo: {
        name: string;
        avatar: string;
    };
    onDeletePost: (id: string) => Promise<void>;
    onCreatePost: (post: { title: string, content: string, imageUrl?: string }) => Promise<void>;
    onEditPost: (id: string, post: { title: string, content: string, imageUrl?: string }) => Promise<void>;
    onUploadPostImage: (file: File) => Promise<string>;
    onSwitchToStore: () => void;
}

export function CommunityFeed({
    posts,
    latestProducts,
    merchantInfo,
    onDeletePost,
    onCreatePost,
    onEditPost,
    onUploadPostImage,
    onSwitchToStore
}: CommunityFeedProps) {
    const t = useTranslations('StorefrontSettings');
    const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
    const [likedPosts, setLikedPosts] = useState<string[]>([]);
    const [tempPostImage, setTempPostImage] = useState<string | null>(null);
    const [content, setContent] = useState("");
    const [carouselIndex, setCarouselIndex] = useState(0);
    const carouselRef = useRef<HTMLDivElement>(null);
    const postImageInputRef = useRef<HTMLInputElement>(null);

    // Dropdown & Inline Edit States
    const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);
    const [editingPostId, setEditingPostId] = useState<string | null>(null);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editImage, setEditImage] = useState<string | null>(null);
    const editImageInputRef = useRef<HTMLInputElement>(null);

    // Editor Height Drag-Resize States
    const [editorHeight, setEditorHeight] = useState(200);
    const [editEditorHeight, setEditEditorHeight] = useState(200);
    const isDraggingEditor = useRef(false);
    const isDraggingEditEditor = useRef(false);

    useEffect(() => {
        const onMouseMove = (e: MouseEvent) => {
            if (isDraggingEditor.current) {
                const container = document.getElementById("community-editor-wrapper");
                if (container) {
                    const rect = container.getBoundingClientRect();
                    const newHeight = e.clientY - rect.top;
                    if (newHeight >= 80 && newHeight <= 600) setEditorHeight(newHeight);
                }
            }
            if (isDraggingEditEditor.current) {
                const container = document.getElementById("community-edit-editor-wrapper");
                if (container) {
                    const rect = container.getBoundingClientRect();
                    const newHeight = e.clientY - rect.top;
                    if (newHeight >= 80 && newHeight <= 600) setEditEditorHeight(newHeight);
                }
            }
        };

        const onMouseUp = () => {
            isDraggingEditor.current = false;
            isDraggingEditEditor.current = false;
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
        return () => {
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
        };
    }, []);

    const scrollCarousel = (direction: 'next' | 'prev') => {
        if (!carouselRef.current) return;
        const container = carouselRef.current;
        const scrollAmount = container.clientWidth;
        container.scrollBy({
            left: direction === 'next' ? scrollAmount : -scrollAmount,
            behavior: 'smooth'
        });
    };

    const handleCreatePost = async () => {
        const titleEl = document.getElementById('post-title') as HTMLInputElement;
        const title = titleEl.value;
        if (!content) return;

        await onCreatePost({ title, content, imageUrl: tempPostImage || undefined });
        titleEl.value = '';
        setContent('');
        setTempPostImage(null);
    };

    const handleSaveEdit = async (id: string) => {
        if (!editContent) return;
        await onEditPost(id, { title: editTitle, content: editContent, imageUrl: editImage || undefined });
        setEditingPostId(null);
    };

    const handleCancelEdit = () => {
        setEditingPostId(null);
        setEditTitle("");
        setEditContent("");
        setEditImage(null);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-12">
            {/* Latest Products Preview */}
            {latestProducts.length > 0 && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h3 className="text-zinc-900 dark:text-zinc-200 tracking-tight">{t('community.latestFromStore')}</h3>
                        </div>
                        <button
                            onClick={onSwitchToStore}
                            className="group/btn flex items-center gap-1 text-zinc-650 hover:text-zinc-905 dark:text-zinc-300 dark:hover:text-zinc-200 transition-colors"
                        >
                            <span className="border-b border-transparent group-hover/btn:border-zinc-900 dark:group-hover/btn:border-white transition-all">{t('community.viewAll')}</span>
                            <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                        </button>
                    </div>

                    <div className="relative group/carousel">
                        <div className="absolute top-1/2 left-2 -translate-y-1/2 z-20 sm:hidden">
                            <button
                                onClick={() => scrollCarousel('prev')}
                                disabled={carouselIndex === 0}
                                className="p-3 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl text-zinc-900 dark:text-zinc-200 disabled:opacity-0 transition-all active:scale-90"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="absolute top-1/2 right-2 -translate-y-1/2 z-20 sm:hidden">
                            <button
                                onClick={() => scrollCarousel('next')}
                                disabled={carouselIndex === latestProducts.length - 1}
                                className="p-3 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl text-zinc-900 dark:text-zinc-200 disabled:opacity-0 transition-all active:scale-90"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        <div
                            ref={carouselRef}
                            className="flex sm:grid sm:grid-cols-3 gap-6 overflow-x-auto sm:overflow-x-visible snap-x snap-mandatory scrollbar-hide pb-4 sm:pb-0"
                        >
                            {latestProducts.map((product) => (
                                <div key={product.id} className="w-full shrink-0 sm:shrink snap-center px-0.5">
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Post Creator */}
            <div className="p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 space-y-4">
                <input
                    type="file"
                    ref={postImageInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={async (e) => {
                        if (e.target.files?.[0]) {
                            const url = await onUploadPostImage(e.target.files[0]);
                            setTempPostImage(url);
                        }
                    }}
                />
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center overflow-hidden">
                        <img src={merchantInfo.avatar} className="w-full h-full object-cover" alt="Merchant" />
                    </div>
                    <input
                        id="post-title"
                        placeholder={t('community.announcementTitle')}
                        className="flex-1 bg-transparent text-zinc-900 dark:text-zinc-200 focus:outline-none placeholder:text-zinc-600 dark:placeholder:text-zinc-650"
                    />
                </div>
                <div id="community-editor-wrapper" className="w-full relative flex flex-col">
                    <RichTextEditor
                        content={content}
                        onChange={setContent}
                        placeholder={t('community.writeSomething')}
                        minHeightClass="min-h-[160px]"
                        paddingClass="p-3"
                        style={{ height: `${editorHeight}px` }}
                        className="w-full text-zinc-800 dark:text-zinc-200"
                    />
                    <div
                        onMouseDown={(e) => {
                            e.preventDefault();
                            isDraggingEditor.current = true;
                        }}
                        className="cursor-row-resize flex items-center justify-center"
                        title={t('community.dragResizeEditor')}
                    >
                        <div className="w-8 h-[5px] -mt-[3px] rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    </div>
                </div>

                {tempPostImage && (
                    <div className="relative rounded-lg overflow-hidden border border-zinc-850">
                        <img src={tempPostImage} className="w-full max-h-40 object-cover" alt="Preview" />
                        <button onClick={() => setTempPostImage(null)} className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-lg text-zinc-200 hover:bg-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                )}

                <div className="flex items-center justify-between ">
                    <div className="flex items-center gap-2">
                        <button onClick={() => postImageInputRef.current?.click()} className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-400 transition-all"><ImageIcon className="w-6 h-6" /></button>
                    </div>
                    <button
                        onClick={handleCreatePost}
                        className="px-4 py-1.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-md hover:bg-zinc-850 dark:hover:bg-zinc-100 transition-all cursor-pointer"
                    >
                        {t('community.post')}
                    </button>
                </div>
            </div>

            {/* Feed List */}
            <div className="space-y-6">
                {posts.map((post) => {
                    const isEditing = editingPostId === post.id;

                    if (isEditing) {
                        return (
                            <div key={post.id} className="p-6 rounded-xl border border-zinc-300 dark:border-zinc-705 space-y-4 bg-zinc-50/20 dark:bg-zinc-900/10">
                                <input
                                    type="file"
                                    ref={editImageInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={async (e) => {
                                        if (e.target.files?.[0]) {
                                            const url = await onUploadPostImage(e.target.files[0]);
                                            setEditImage(url);
                                        }
                                    }}
                                />
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center overflow-hidden">
                                        <img src={merchantInfo.avatar} className="w-full h-full object-cover" alt="Merchant" />
                                    </div>
                                    <input
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                        placeholder={t('community.announcementTitle')}
                                        className="flex-1 bg-transparent text-zinc-900 dark:text-zinc-200 focus:outline-none placeholder:text-zinc-650"
                                    />
                                </div>
                                <div id="community-edit-editor-wrapper" className="w-full relative flex flex-col">
                                    <RichTextEditor
                                        content={editContent}
                                        onChange={setEditContent}
                                        placeholder={t('community.writeSomething')}
                                        minHeightClass="min-h-[60px]"
                                        paddingClass="p-3"
                                        style={{ height: `${editEditorHeight}px` }}
                                        className="w-full text-zinc-800 dark:text-zinc-200"
                                    />
                                    <div
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            isDraggingEditEditor.current = true;
                                        }}
                                        className="h-2 w-full cursor-row-resize bg-zinc-100 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-center"
                                        title={t('community.dragResizeEditor')}
                                    >
                                        <div className="w-8 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                                    </div>
                                </div>

                                {editImage && (
                                    <div className="relative rounded-lg overflow-hidden border border-zinc-300 dark:border-zinc-800">
                                        <img src={editImage} className="w-full max-h-40 object-cover" alt="Preview" />
                                        <button onClick={() => setEditImage(null)} className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-lg text-zinc-200 hover:bg-red-500 transition-colors">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}

                                <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
                                    <button onClick={() => editImageInputRef.current?.click()} className="p-2 text-zinc-605 dark:text-zinc-300 hover:text-zinc-900 transition-all">
                                        <ImageIcon className="w-5 h-5" />
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={handleCancelEdit}
                                            className="px-4 py-1.5 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all text-xs font-semibold"
                                        >
                                            {t('community.cancel')}
                                        </button>
                                        <button
                                            onClick={() => handleSaveEdit(post.id)}
                                            className="px-4 py-1.5 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-md hover:bg-zinc-850 dark:hover:bg-zinc-100 transition-all text-xs font-semibold"
                                        >
                                            {t('community.saveChanges')}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    }

                    return (
                        <div key={post.id} className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4 hover:border-zinc-300 dark:hover:border-zinc-800 transition-all group relative">

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
                                        <img src={merchantInfo.avatar} className="w-full h-full" alt="Merchant" />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">{merchantInfo.name}</h4>
                                        <p className="text-[10px] text-zinc-505">{new Date(post.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {post.report && post.report.reportsCount > 0 && (
                                        <div className="flex items-center gap-1 px-2 py-1 rounded bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 text-[10px] font-semibold animate-pulse shrink-0">
                                            <AlertCircle className="w-3 h-3" />
                                            <span>{t('community.reportedTimes', { count: post.report.reportsCount })}</span>
                                        </div>
                                    )}

                                    <div className="relative shrink-0">
                                        <button
                                            onClick={() => setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)}
                                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all text-zinc-500 dark:text-zinc-400 cursor-pointer"
                                        >
                                            <MoreVertical className="w-4.5 h-4.5" />
                                        </button>

                                        {openMenuPostId === post.id && (
                                            <>
                                                <div className="fixed inset-0 z-30" onClick={() => setOpenMenuPostId(null)} />
                                                <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl py-1 z-40">
                                                    <button
                                                        onClick={() => {
                                                            setEditingPostId(post.id);
                                                            setEditTitle(post.title || "");
                                                            setEditContent(post.content || "");
                                                            setEditImage(post.imageUrl || null);
                                                            setOpenMenuPostId(null);
                                                        }}
                                                        className="w-full text-left px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                                                    >
                                                        {t('community.edit')}
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setPostToDelete(post.id);
                                                            setOpenMenuPostId(null);
                                                        }}
                                                        className="w-full text-left px-3 py-1.5 text-xs text-red-650 hover:bg-red-500/5 dark:text-red-400 transition-colors flex items-center gap-2 font-semibold cursor-pointer"
                                                    >
                                                        {t('community.delete')}
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {post.title && <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-200 tracking-tight">{post.title}</h3>}
                                <div className="relative">
                                    <div
                                        className={`prose dark:prose-invert max-w-none text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 prose-p:my-1 prose-a:text-blue-500 hover:prose-a:underline ${!expandedPosts[post.id] ? 'line-clamp-5' : ''}`}
                                        dangerouslySetInnerHTML={{ __html: post.content }}
                                    />
                                    {post.content && post.content.length > 250 && (
                                        <button
                                            onClick={() => setExpandedPosts(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                                            className="text-xs text-zinc-900 dark:text-zinc-200 mt-2 hover:underline cursor-pointer"
                                        >
                                            {expandedPosts[post.id] ? t('community.showLess') : t('community.readMore')}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {post.imageUrl && (
                                <div className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 max-h-96">
                                    <img src={post.imageUrl} className="w-full h-full object-cover" alt="Post" />
                                </div>
                            )}

                            <div className="flex items-center gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 ">
                                <button
                                    onClick={() => {
                                        const isLiked = likedPosts.includes(post.id);
                                        if (isLiked) {
                                            setLikedPosts(likedPosts.filter(id => id !== post.id));
                                        } else {
                                            setLikedPosts([...likedPosts, post.id]);
                                        }
                                    }}
                                    className={`flex items-center gap-1.5 transition-colors cursor-pointer ${likedPosts.includes(post.id) ? 'text-pink-500' : 'hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                                >
                                    <Heart className={`w-5 h-5 ${likedPosts.includes(post.id) ? 'fill-current' : ''}`} />
                                    <span>{post.likesCount + (likedPosts.includes(post.id) ? 1 : 0)}</span>
                                </button>
                                <div className="flex items-center gap-1.5 ml-auto hover:text-zinc-900 dark:hover:text-zinc-300 text-zinc-600 dark:text-zinc-300">
                                    <span className="flex items-center gap-1"><Share2 className="w-5 h-5" /> {post.sharesCount || 0}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <ConfirmModal
                isOpen={!!postToDelete}
                onClose={() => setPostToDelete(null)}
                onConfirm={async () => {
                    if (postToDelete) {
                        await onDeletePost(postToDelete);
                        setPostToDelete(null);
                    }
                }}
                title={t('community.deleteConfirmTitle') || "Delete Post"}
                description={t('community.deleteConfirm') || "Are you sure you want to delete this post?"}
                confirmText={t('community.delete') || "Delete"}
                cancelText={t('community.cancel') || "Cancel"}
                isDestructive
            />
        </div>
    );
}
