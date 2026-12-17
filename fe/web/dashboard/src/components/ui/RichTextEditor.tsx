"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';

import {
  Bold, Italic, Underline as UnderlineIcon,
  List, ListOrdered, Link as LinkIcon,
  Image as ImageIcon, Strikethrough, Quote,
  Undo, Redo, AlignLeft, AlignCenter,
  AlignRight, AlignJustify, Highlighter,
  Palette, Heading1, Heading2, Type
} from 'lucide-react';
import { useCallback } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
  minHeightClass?: string;
  paddingClass?: string;
  style?: React.CSSProperties;
}

const EXTENSIONS = [
  StarterKit,
  Underline,
  TextAlign.configure({
    types: ['heading', 'paragraph'],
  }),
  TextStyle,
  Color,
  Highlight.configure({ multicolor: true }),
  Link.configure({
    openOnClick: false,
    HTMLAttributes: {
      class: 'text-blue-500 underline',
    },
  }),
  Image.configure({
    HTMLAttributes: {
      class: 'rounded-lg max-w-full my-4 border border-zinc-300 dark:border-zinc-800 shadow-lg',
    },
  }),
];

const MenuBar = ({ editor }: { editor: any }) => {
  const addImage = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('URL của hình ảnh:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL liên kết:', previousUrl);

    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  if (!editor) {
    return null;
  }

  const MenuButton = ({ onClick, isActive, icon, title, disabled = false }: any) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded-lg transition-all ${isActive
        ? 'bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black'
        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200'
        } disabled:opacity-30`}
    >
      {icon}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-zinc-300 dark:border-zinc-800 bg-transparent backdrop-blur-md sticky top-0 z-10 transition-colors">
      {/* Group: History */}
      <div className="flex items-center gap-1 mr-1">
        <MenuButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          icon={<Undo className="w-4 h-4" />}
          title="Hoàn tác"
        />
        <MenuButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          icon={<Redo className="w-4 h-4" />}
          title="Làm lại"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

      {/* Group: Typography */}
      <div className="flex items-center gap-1">
        <MenuButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive('heading', { level: 1 })}
          icon={<Heading1 className="w-4 h-4" />}
          title="Tiêu đề 1"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          icon={<Heading2 className="w-4 h-4" />}
          title="Tiêu đề 2"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          icon={<Bold className="w-4 h-4" />}
          title="In đậm"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          icon={<Italic className="w-4 h-4" />}
          title="In nghiêng"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          icon={<UnderlineIcon className="w-4 h-4" />}
          title="Gạch chân"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          icon={<Strikethrough className="w-4 h-4" />}
          title="Gạch ngang"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

      {/* Group: Colors & Highlighting */}
      <div className="flex items-center gap-1">
        <MenuButton
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          isActive={editor.isActive('highlight')}
          icon={<Highlighter className="w-4 h-4" />}
          title="Highlight"
        />
        <MenuButton
          onClick={() => {
            const color = window.prompt('Nhập mã màu (hex):', '#ff0000');
            if (color) editor.chain().focus().setColor(color).run();
          }}
          isActive={editor.isActive('textStyle', { color: editor.getAttributes('textStyle').color })}
          icon={<Palette className="w-4 h-4" />}
          title="Màu chữ"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

      {/* Group: Alignment */}
      <div className="flex items-center gap-1">
        <MenuButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
          icon={<AlignLeft className="w-4 h-4" />}
          title="Căn trái"
        />
        <MenuButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
          icon={<AlignCenter className="w-4 h-4" />}
          title="Căn giữa"
        />
        <MenuButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
          icon={<AlignRight className="w-4 h-4" />}
          title="Căn phải"
        />
        <MenuButton
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          isActive={editor.isActive({ textAlign: 'justify' })}
          icon={<AlignJustify className="w-4 h-4" />}
          title="Căn đều"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

      {/* Group: Lists & Blocks */}
      <div className="flex items-center gap-1">
        <MenuButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          icon={<List className="w-4 h-4" />}
          title="Danh sách dấu chấm"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          icon={<ListOrdered className="w-4 h-4" />}
          title="Danh sách số"
        />
        <MenuButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          icon={<Quote className="w-4 h-4" />}
          title="Trích dẫn"
        />
      </div>

      <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

      {/* Group: Media & Links */}
      <div className="flex items-center gap-1">
        <MenuButton
          onClick={setLink}
          isActive={editor.isActive('link')}
          icon={<LinkIcon className="w-4 h-4" />}
          title="Chèn liên kết"
        />
        <MenuButton
          onClick={addImage}
          icon={<ImageIcon className="w-4 h-4" />}
          title="Chèn hình ảnh"
        />
      </div>
    </div>
  );
};

const RichTextEditor = ({
  content,
  onChange,
  placeholder,
  className,
  minHeightClass = "min-h-[300px]",
  paddingClass = "p-8",
  style,
}: RichTextEditorProps) => {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: EXTENSIONS,
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: `prose dark:prose-invert max-w-none focus:outline-none ${minHeightClass} ${paddingClass} text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 leading-relaxed`,
      },
    },
  });

  return (
    <div 
      className={`border border-zinc-300 dark:border-zinc-800 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-zinc-950/5 dark:focus-within:ring-white/5 transition-all bg-transparent ${className}`}
      style={style}
    >
      <MenuBar editor={editor} />
      <div className="max-h-[600px] overflow-y-auto custom-scrollbar min-h-[80px]">
        <EditorContent editor={editor} />
      </div>
      <style jsx global>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #adb5bd;
          pointer-events: none;
          height: 0;
        }
        .prose img {
          display: block;
          margin-left: auto;
          margin-right: auto;
          max-width: 100%;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .prose img:hover {
          transform: scale(1.01);
        }
        .prose blockquote {
          border-left: 4px solid #e2e8f0;
          padding-left: 1rem;
          font-style: italic;
          color: #64748b;
        }
        .dark .prose blockquote {
          border-left-color: #1e293b;
          color: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;
