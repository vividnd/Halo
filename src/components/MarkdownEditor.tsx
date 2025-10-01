import React, { useState, useCallback, useRef, useEffect } from 'react';
import { marked } from 'marked';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { githubLight } from '@uiw/codemirror-theme-github';
import { MarkdownAPI, SavedContent } from '../services/api';

interface MarkdownEditorProps {
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ 
  initialContent = '', 
  onContentChange 
}) => {
  const [content, setContent] = useState(initialContent);
  const [isLoading, setIsLoading] = useState(false);
  const [useCodeMirror, setUseCodeMirror] = useState(false);
  const [savedDocuments, setSavedDocuments] = useState<SavedContent[]>([]);
  const [showSavedDocs, setShowSavedDocs] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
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

  const handleSaveToAPI = useCallback(async () => {
    if (!content.trim()) return;
    
    setIsSaving(true);
    try {
      const title = content.split('\n')[0].replace(/^#+\s*/, '') || 'Untitled Document';
      await MarkdownAPI.saveContent(content, title);
      
      // Show success message
      const button = document.querySelector('[data-api-save-button]') as HTMLButtonElement;
      if (button) {
        const originalText = button.textContent;
        button.textContent = 'Saved to Cloud!';
        button.classList.add('bg-green-600');
        setTimeout(() => {
          button.textContent = originalText;
          button.classList.remove('bg-green-600');
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to save to API:', error);
      alert('Failed to save to cloud storage. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [content]);

  const handleLoadSavedDocuments = useCallback(async () => {
    setIsLoadingDoc(true);
    try {
      const documents = await MarkdownAPI.listSavedContent();
      setSavedDocuments(documents);
      setShowSavedDocs(true);
    } catch (error) {
      console.error('Failed to load documents:', error);
      alert('Failed to load saved documents. Please try again.');
    } finally {
      setIsLoadingDoc(false);
    }
  }, []);

  const handleLoadDocument = useCallback(async (doc: SavedContent) => {
    if (!doc.id) return;
    
    setIsLoadingDoc(true);
    try {
      const loadedDoc = await MarkdownAPI.loadContent(doc.id);
      handleContentChange(loadedDoc.body);
      setShowSavedDocs(false);
    } catch (error) {
      console.error('Failed to load document:', error);
      alert('Failed to load document. Please try again.');
    } finally {
      setIsLoadingDoc(false);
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey)) {
        switch (e.key) {
          case 's':
            e.preventDefault();
            handleSaveToLocalStorage();
            break;
          case 'o':
            e.preventDefault();
            fileInputRef.current?.click();
            break;
          case 'd':
            e.preventDefault();
            handleDownload();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleSaveToLocalStorage, handleDownload]);

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold text-gray-800">Markdown Editor</h2>
          <div className="flex items-center space-x-2">
            <label className="flex items-center text-sm text-gray-600">
              <input
                type="checkbox"
                checked={useCodeMirror}
                onChange={(e) => setUseCodeMirror(e.target.checked)}
                className="mr-1"
              />
              Syntax Highlighting
            </label>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Upload Markdown File (Ctrl/Cmd + O)"
          >
            📁 Upload
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Download as Markdown (Ctrl/Cmd + D)"
          >
            💾 Download
          </button>
          <button
            onClick={handleSaveToLocalStorage}
            data-save-button
            className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white border border-blue-600 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Save to Local Storage (Ctrl/Cmd + S)"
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
          <button
            onClick={handleSaveToAPI}
            data-api-save-button
            disabled={isSaving}
            className="flex items-center px-3 py-1 text-sm bg-green-600 text-white border border-green-600 rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            title="Save to Cloud Storage"
          >
            {isSaving ? '⏳ Saving...' : '☁️ Save to Cloud'}
          </button>
          <button
            onClick={handleLoadSavedDocuments}
            disabled={isLoadingDoc}
            className="flex items-center px-3 py-1 text-sm bg-purple-600 text-white border border-purple-600 rounded hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            title="Load from Cloud Storage"
          >
            {isLoadingDoc ? '⏳ Loading...' : '☁️ Load from Cloud'}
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
            {useCodeMirror ? (
              <CodeMirror
                value={content}
                onChange={handleContentChange}
                theme={githubLight}
                extensions={[markdown()]}
                basicSetup={{
                  lineNumbers: true,
                  foldGutter: true,
                  dropCursor: false,
                  allowMultipleSelections: false,
                  indentOnInput: true,
                  bracketMatching: true,
                  closeBrackets: true,
                  autocompletion: true,
                  highlightSelectionMatches: false,
                  searchKeymap: true,
                }}
                className="h-full"
                aria-label="Markdown editor with syntax highlighting"
              />
            ) : (
              <textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Start typing your markdown here..."
                className="w-full h-full resize-none border-0 focus:ring-0 focus:outline-none text-sm font-mono leading-relaxed"
                style={{ minHeight: '400px' }}
                aria-label="Markdown editor"
              />
            )}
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

      {/* Saved Documents Modal */}
      {showSavedDocs && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-96 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Saved Documents</h3>
                <button
                  onClick={() => setShowSavedDocs(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="px-6 py-4 max-h-64 overflow-y-auto">
              {savedDocuments.length === 0 ? (
                <p className="text-gray-500 text-center">No saved documents found.</p>
              ) : (
                <div className="space-y-2">
                  {savedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 border border-gray-200 rounded hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleLoadDocument(doc)}
                    >
                      <h4 className="font-medium text-gray-900">{doc.title}</h4>
                      <p className="text-sm text-gray-600 truncate">
                        {doc.body.substring(0, 100)}...
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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

export default MarkdownEditor;