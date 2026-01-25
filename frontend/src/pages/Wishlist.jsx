import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import SupervisorCard from '../components/SupervisorCard';
import { Card, Button, Badge } from '../components/ui';
import { FiHeart, FiSearch } from 'react-icons/fi';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const response = await API.get('/wishlist');
      setWishlist(response.data);
    } catch (error) {
      console.error('Failed to load wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-600 mt-4">Loading wishlist...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FiHeart className="text-red-500" />
            My Wishlist
          </h1>
          <p className="text-gray-600 mt-1">
            Your saved supervisors for thesis supervision
          </p>
        </div>
        <Badge variant="primary" size="lg">
          {wishlist?.supervisors.length || 0} / {wishlist?.maxLimit || 10}
        </Badge>
      </div>

      {/* Wishlist Grid */}
      {wishlist?.supervisors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.supervisors.map((supervisor) => (
            <SupervisorCard key={supervisor._id} supervisor={supervisor} onUpdate={loadWishlist} />
          ))}
        </div>
      ) : (
        <Card className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiHeart className="text-red-500" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-6">
              Start adding supervisors to your wishlist to keep track of potential thesis supervisors.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/search')}
              icon={FiSearch}
            >
              Find Supervisors
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Wishlist;