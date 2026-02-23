import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { apiClient } from '../../lib/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { parseJwt } from '../../utils/jwt';
import { Heart } from 'lucide-react';

interface Post {
  id: number;
  message: string;
  publicationDate: string;
  alias: string;
  likesCount: number;
}

export const Feed = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const token = useAuthStore((state) => state.token);
  const userPayload = token ? parseJwt(token) : null;

  const fetchFeed = async () => {
    try {
      // Apunta al post-service en el puerto 8083
      const response = await apiClient.get('http://localhost:8083/api/v1/posts/feed');
      setPosts(response.data);
    } catch (error) {
      console.error("Error obteniendo el feed", error);
    }
  };

  useEffect(() => {
    fetchFeed();

    // Configuración del cliente WebSocket STOMP
    const client = new Client({
      brokerURL: 'ws://localhost:8083/ws/websocket',
      reconnectDelay: 5000,
      onConnect: () => {
        console.log("Conectado al WebSocket de Likes");
        client.subscribe('/topic/likes', (message) => {
          const update = JSON.parse(message.body);
          setPosts((currentPosts) =>
            currentPosts.map((p) =>
              p.id === update.postId ? { ...p, likesCount: update.newCount } : p
            )
          );
        });
      }
    });

    client.activate();
    return () => { client.deactivate(); }; 
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !userPayload) return;

    try {
      await apiClient.post('http://localhost:8083/api/v1/posts', {
        userId: userPayload.userId,
        message: newMessage
      });
      setNewMessage('');
      fetchFeed();
    } catch (error) {
      console.error("Error creando post", error);
    }
  };

  const handleToggleLike = async (postId: number) => {
    try {
      await apiClient.post(`http://localhost:8083/api/v1/posts/${postId}/like`, {
        userId: userPayload?.userId
      });
    } catch (error) {
      console.error("Error dando like", error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <form onSubmit={handleCreatePost}>
          <textarea
            className="w-full border rounded-lg p-3 text-gray-700 focus:outline-none focus:ring focus:border-blue-300 resize-none"
            rows={3}
            placeholder="¿Qué estás pensando?"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            maxLength={500}
            required
          />
          <div className="flex justify-end mt-2">
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-semibold transition-colors">
              Publicar
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        {posts.length === 0 ? (
          <p className="text-center text-gray-500">No hay publicaciones de otros usuarios para mostrar.</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-white p-4 rounded-lg shadow-sm border">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-gray-800">@{post.alias}</span>
                <span className="text-xs text-gray-500">
                  {new Date(post.publicationDate).toLocaleString()}
                </span>
              </div>
              <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.message}</p>
              
              <div className="flex items-center text-gray-500">
                <button 
                  onClick={() => handleToggleLike(post.id)}
                  className="flex items-center hover:text-red-500 transition-colors focus:outline-none group"
                >
                  <Heart className="w-5 h-5 mr-1 group-hover:fill-red-500" />
                  <span className="font-medium">{post.likesCount}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};