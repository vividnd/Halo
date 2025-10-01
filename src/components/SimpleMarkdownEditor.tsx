import React, { useState, useCallback, useRef } from 'react';
import { marked } from 'marked';

interface SimpleMarkdownEditorProps {
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

const SimpleMarkdownEditor: React.FC<SimpleMarkdownEditorProps> = ({ 
  initialContent = '', 
  onContentChange 
}) => {
  const [content, setContent] = useState(initialContent);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Configure marked options
  marked.setOptions({
    breaks: true,
    gfm: true,
  });

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
    onContentChange?.(newContent);
  }, [onContentChange]);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/markdown') {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        handleContentChange(text);
        setIsLoading(false);
      };
      reader.readAsText(file);
    }
  }, [handleContentChange]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'markdown-preview.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [content]);

  const handleSaveToLocalStorage = useCallback(() => {
    localStorage.setItem('markdown-content', content);
    // Show a brief success message
    const button = document.querySelector('[data-save-button]') as HTMLButtonElement;
    if (button) {
      const originalText = button.textContent;
      button.textContent = 'Saved!';
      button.classList.add('bg-green-600');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('bg-green-600');
      }, 1000);
    }
  }, [content]);

  const handleLoadFromLocalStorage = useCallback(() => {
    const savedContent = localStorage.getItem('markdown-content');
    if (savedContent) {
      handleContentChange(savedContent);
    }
  }, [handleContentChange]);

  const renderMarkdown = (text: string) => {
    try {
      return marked(text) as string;
    } catch (error) {
      console.error('Markdown parsing error:', error);
      return '<p>Error parsing markdown</p>';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold text-gray-800">Markdown Editor</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Upload Markdown File"
          >
            📁 Upload
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Download as Markdown"
          >
            💾 Download
          </button>
          <button
            onClick={handleSaveToLocalStorage}
            data-save-button
            className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white border border-blue-600 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Save to Local Storage"
          >
            💾 Save
          </button>
          <button
            onClick={handleLoadFromLocalStorage}
            className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Load from Local Storage"
          >
            🔄 Load
          </button>
        </div>
      </div>

      {/* Editor and Preview */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Editor Panel */}
        <div className="flex-1 flex flex-col border-r border-gray-200">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
            <h3 className="text-sm font-medium text-gray-700">Editor</h3>
          </div>
          <div className="flex-1 p-4">
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start typing your markdown here..."
              className="w-full h-full resize-none border-0 focus:ring-0 focus:outline-none text-sm font-mono leading-relaxed"
              style={{ minHeight: '400px' }}
              aria-label="Markdown editor"
            />
          </div>
        </div>

        {/* Preview Panel */}
        <div className="flex-1 flex flex-col">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
            <h3 className="text-sm font-medium text-gray-700">Preview</h3>
          </div>
          <div className="flex-1 p-4 overflow-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
                aria-label="Markdown preview"
              />
            )}
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,text/markdown"
        onChange={handleFileUpload}
        className="hidden"
        aria-label="Upload markdown file"
      />
    </div>
  );
};

export default SimpleMarkdownEditor;

