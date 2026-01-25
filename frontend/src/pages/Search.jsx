import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import SupervisorCard from '../components/SupervisorCard';
import { Card, Button, Input, Select, Alert } from '../components/ui';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';

const Search = () => {
  const [urlSearchParams] = useSearchParams();
  const groupId = urlSearchParams.get('groupId');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filters, setFilters] = useState({
    topics: [],
    interests: [],
    skills: [],
  });

  const [searchParams, setSearchParams] = useState({
    role: 'supervisor',
    query: '',
    topic: '',
    interest: '',
    skill: '',
    availability: '',
  });

  useEffect(() => {
    loadFilterOptions();
    performSearch();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const response = await API.get('/profile/filters', {
        params: { role: 'supervisor' },
      });
      setFilters(response.data);
    } catch (error) {
      console.error('Failed to load filters:', error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.keys(searchParams).forEach((key) => {
        if (searchParams[key]) {
          params[key] = searchParams[key];
        }
      });

      const response = await API.get('/profile/search', { params });
      setResults(response.data.data || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch();
  };

  const clearFilters = () => {
    setSearchParams({
      role: 'supervisor',
      query: '',
      topic: '',
      interest: '',
      skill: '',
      availability: '',
    });
    setTimeout(() => performSearch(), 0);
  };

  const availabilityOptions = [
    { value: '', label: 'All' },
    { value: 'available', label: 'Available' },
    { value: 'limited', label: 'Limited' },
    { value: 'unavailable', label: 'Unavailable' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Supervisor</h1>
        <p className="text-gray-600">
          {groupId
            ? 'Select a supervisor for your group'
            : 'Search and filter supervisors based on topics, interests, and availability'}
        </p>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Search Filters */}
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <FiFilter className="text-blue-600" size={20} />
          <h2 className="text-lg font-semibold text-gray-900">Search Filters</h2>
        </div>

        <form onSubmit={handleSearch} className="space-y-5">
          <Input
            id="query"
            name="query"
            placeholder="Search by name or bio..."
            value={searchParams.query}
            onChange={handleFilterChange}
            icon={FiSearch}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select
              label="Research Topic"
              id="topic"
              name="topic"
              value={searchParams.topic}
              onChange={handleFilterChange}
              options={[
                { value: '', label: 'All Topics' },
                ...filters.topics.map((t) => ({ value: t, label: t })),
              ]}
            />

            <Select
              label="Interest"
              id="interest"
              name="interest"
              value={searchParams.interest}
              onChange={handleFilterChange}
              options={[
                { value: '', label: 'All Interests' },
                ...filters.interests.map((i) => ({ value: i, label: i })),
              ]}
            />

            <Select
              label="Skill"
              id="skill"
              name="skill"
              value={searchParams.skill}
              onChange={handleFilterChange}
              options={[
                { value: '', label: 'All Skills' },
                ...filters.skills.map((s) => ({ value: s, label: s })),
              ]}
            />

            <Select
              label="Availability"
              id="availability"
              name="availability"
              value={searchParams.availability}
              onChange={handleFilterChange}
              options={availabilityOptions}
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={loading} icon={FiSearch}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
            <Button type="button" variant="outline" onClick={clearFilters} icon={FiX}>
              Clear Filters
            </Button>
          </div>
        </form>
      </Card>

      {/* Results */}
      <div>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-600 mt-4">Searching for supervisors...</p>
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Found {results.length} {results.length === 1 ? 'Supervisor' : 'Supervisors'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((supervisor) => (
                <SupervisorCard
                  key={supervisor._id}
                  supervisor={supervisor}
                  groupId={groupId}
                  onRequestSent={(msg) => setMessage({ type: 'success', text: msg })}
                />
              ))}
            </div>
          </>
        ) : (
          <Card className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiSearch className="text-gray-400" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No supervisors found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your filters or search terms to find more results.
              </p>
              <Button variant="outline" onClick={clearFilters} icon={FiX}>
                Clear All Filters
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Search;