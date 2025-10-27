import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { boardService } from '../services/boardService';
import { Board, BoardListResponse } from '../types/board';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: between;
  align-items: center;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
`;

const Title = styled.h1`
  color: #333;
  margin: 0;
`;

const CreateButton = styled(Link)`
  background: #007bff;
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-weight: 500;

  &:hover {
    background: #0056b3;
  }
`;

const PostGrid = styled.div`
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const PostCard = styled.div`
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const PostTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.25rem;
`;

const PostCategory = styled.span`
  background: #e9ecef;
  color: #495057;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  display: inline-block;
`;

const PostContent = styled.p`
  color: #666;
  line-height: 1.5;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const PostMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #999;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const Button = styled(Link)`
  background: #007bff;
  color: white;
  text-decoration: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;

  &.danger {
    background: #dc3545;
  }

  &.secondary {
    background: #6c757d;
  }
`;

const DeleteButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
  cursor: pointer;

  &:hover {
    background: #c82333;
  }
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 2rem;
`;

interface PageButtonProps {
  active?: boolean;
}

const PageButton = styled.button<PageButtonProps>`
  background: ${(props) => props.active ? '#007bff' : 'white'};
  color: ${(props) => props.active ? 'white' : '#007bff'};
  border: 1px solid #007bff;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Loading = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
`;

const Posts: React.FC = () => {
  const [posts, setPosts] = useState<Board[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);

  useEffect(() => {
    loadPosts();
  }, [currentPage]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await boardService.getBoards(currentPage, 10);
      const data: BoardListResponse = response.data;
      
      setPosts(data.content);
      setTotalPages(data.totalPages || 1);
    } catch (error: any) {
      setError('Failed to load posts');
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId: number) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await boardService.deleteBoard(postId);
        loadPosts(); // Reload posts after deletion
      } catch (error: any) {
        setError('Failed to delete post');
        console.error('Failed to delete post:', error);
      }
    }
  };

  if (loading) {
    return <Loading>Loading posts...</Loading>;
  }

  return (
    <Container>
      <Header>
        <Title>Posts</Title>
        <CreateButton to="/posts/create">Create New Post</CreateButton>
      </Header>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <PostGrid>
        {posts.map(post => (
          <PostCard key={post.id}>
            <PostCategory>{post.category}</PostCategory>
            <PostTitle>{post.title}</PostTitle>
            <PostContent>
              {post.content}
            </PostContent>
            <PostMeta>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              <Actions>
                <Button to={`/posts/${post.id}`} className="secondary">
                  View
                </Button>
                <Button to={`/posts/${post.id}/edit`}>
                  Edit
                </Button>
                <DeleteButton onClick={() => handleDelete(post.id)}>
                  Delete
                </DeleteButton>
              </Actions>
            </PostMeta>
          </PostCard>
        ))}
      </PostGrid>

      {posts.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
          No posts found. Create your first post!
        </div>
      )}

      {totalPages > 1 && (
        <Pagination>
          <PageButton 
            disabled={currentPage === 0}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </PageButton>
          
          {[...Array(totalPages)].map((_, index) => (
            <PageButton
              key={index}
              active={currentPage === index}
              onClick={() => setCurrentPage(index)}
            >
              {index + 1}
            </PageButton>
          ))}
          
          <PageButton 
            disabled={currentPage === totalPages - 1}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </PageButton>
        </Pagination>
      )}
    </Container>
  );
};

export default Posts;