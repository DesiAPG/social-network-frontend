import { useEffect, useState } from 'react';
import { apiClient } from '../../lib/axios';

interface UserProfile {
  names: string;
  surnames: string;
  birthdate: string;
  alias: string;
}

export const Profile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Apunta al user-service en el puerto 8082
        const response = await apiClient.get('http://localhost:8082/api/v1/users/me');
        setProfile(response.data);
      } catch (error) {
        console.error("Error cargando perfil", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div className="text-center mt-10">Cargando perfil...</div>;
  if (!profile) return <div className="text-center mt-10 text-red-500">Error al cargar el perfil.</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-lg mx-auto mt-8">
      <h2 className="text-2xl font-bold border-b pb-4 mb-4 text-gray-800">Mi Perfil</h2>
      <div className="space-y-3">
        <p><span className="font-semibold text-gray-600">Alias:</span> @{profile.alias}</p>
        <p><span className="font-semibold text-gray-600">Nombres:</span> {profile.names}</p>
        <p><span className="font-semibold text-gray-600">Apellidos:</span> {profile.surnames}</p>
        <p><span className="font-semibold text-gray-600">Fecha de nacimiento:</span> {profile.birthdate}</p>
      </div>
    </div>
  );
};