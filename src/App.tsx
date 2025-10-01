import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './components/NotFound';
import MarkdownEditor from './components/MarkdownEditor';

const ErrorTest: React.FC = () => {
  const [shouldError, setShouldError] = useState(false);

  if (shouldError) {
    throw new Error('This is a test error for the error boundary');
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Error Boundary Test
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Click the button below to trigger an error and test the error boundary.
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShouldError(true)}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Trigger Error
              </button>
            </div>
            <div className="mt-4">
              <Link
                to="/"
                className="text-blue-600 hover:text-blue-500 text-sm"
              >
                ← Back to Editor
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [savedContent, setSavedContent] = useState('');

  useEffect(() => {
    // Load saved content from localStorage on app start
    const saved = localStorage.getItem('markdown-content');
    if (saved) {
      setSavedContent(saved);
    }
  }, []);

  const handleContentChange = (content: string) => {
    // Auto-save to localStorage as user types
    localStorage.setItem('markdown-content', content);
  };

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-gray-50">
          {/* Navigation */}
          <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex items-center">
                  <Link
                    to="/"
                    className="flex items-center text-xl font-bold text-gray-900 hover:text-blue-600"
                  >
                    📝 Markdown Preview
                  </Link>
                </div>
                <div className="flex items-center space-x-4">
                  <Link
                    to="/"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Editor
                  </Link>
                  <Link
                    to="/error-test"
                    className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Error Test
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Main Content */}
          <main className="h-screen">
            <Routes>
              <Route
                path="/"
                element={
                  <MarkdownEditor
                    initialContent={savedContent}
                    onContentChange={handleContentChange}
                  />
                }
              />
              <Route path="/error-test" element={<ErrorTest />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
