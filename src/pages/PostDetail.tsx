import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { boardService } from '../services/boardService';
import { Board } from '../types/board';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  display: flex;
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
  flex: 1;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const Button = styled(Link)`
  background: #007bff;
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;

  &.secondary {
    background: #6c757d;
  }

  &.danger {
    background: #dc3545;
  }
`;

const DeleteButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: #c82333;
  }
`;

const PostMeta = styled.div`
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
`;

const Category = styled.span`
  background: #007bff;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
`;

const PostDate = styled.span`
  color: #666;
  font-size: 0.875rem;
`;

const Content = styled.div`
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
`;

const Image = styled.img`
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  margin: 1rem 0;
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

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Board | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (id) {
      loadPost(parseInt(id));
    }
  }, [id]);

  const loadPost = async (postId: number) => {
    try {
      setLoading(true);
      setError('');
      const response = await boardService.getBoard(postId);
      setPost(response.data);
    } catch (error: any) {
      setError('Failed to load post');
      console.error('Failed to load post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!post) return;

    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await boardService.deleteBoard(post.id);
        navigate('/posts');
      } catch (error: any) {
        setError('Failed to delete post');
        console.error('Failed to delete post:', error);
      }
    }
  };

  if (loading) {
    return <Loading>Loading post...</Loading>;
  }

  if (!post) {
    return <ErrorMessage>Post not found</ErrorMessage>;
  }

  return (
    <Container>
      <Header>
        <Title>{post.title}</Title>
        <Actions>
          <Button to="/posts" className="secondary">
            Back to List
          </Button>
          <Button to={`/posts/${post.id}/edit`}>
            Edit
          </Button>
          <DeleteButton onClick={handleDelete}>
            Delete
          </DeleteButton>
        </Actions>
      </Header>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <PostMeta>
        <Category>{post.category}</Category>
        <PostDate>Created: {new Date(post.createdAt).toLocaleString()}</PostDate>
      </PostMeta>

      {post.imageUrl && (
        <Image 
          src={`https://front-mission.bigs.or.kr${post.imageUrl}`} 
          alt={post.title}
          onError={(e) => {
            // Hide image if it fails to load
            e.currentTarget.style.display = 'none';
          }}
        />
      )}

      <Content>{post.content}</Content>
    </Container>
  );
};

export default PostDetail;