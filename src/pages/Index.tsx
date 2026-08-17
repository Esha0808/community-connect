
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import MemoryCard from '@/components/MemoryCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMemory } from '@/context/MemoryContext';
import { useAuth } from '@/context/AuthContext';
import { PlusCircle, Search, Filter, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from "@/components/ui/use-toast";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuRadioGroup, 
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';

// Placeholder images for memories without images - high quality nature/landscape images
const placeholderImages = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1615729947596-a598e5de0ab3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582562124811-c09040d0a901?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
];

// Generate mock data for offline/development use
const generateMockMemories = (count = 5) => {
  return Array(count).fill(null).map((_, index) => ({
    id: `mock-${index}`,
    title: `Sample Memory ${index + 1}`,
    description: 'This is a placeholder memory while we connect to the server. Enjoy this beautiful image in the meantime!',
    image: placeholderImages[index % placeholderImages.length],
    tags: ['sample', 'placeholder'],
    likes: [],
    comments: [],
    creatorId: 'mock-user',
    creatorName: 'Demo User',
    creatorImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=120&q=80',
    createdAt: new Date().toISOString(),
  }));
};

const getRandomPlaceholder = () => {
  return placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
};

const Index = () => {
  const { memories, isLoading, fetchMemories, currentPage, totalPages } = useMemory();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [sortOption, setSortOption] = useState('latest');
  const [offlineMode, setOfflineMode] = useState(false);
  const [mockMemories, setMockMemories] = useState(() => generateMockMemories());
  
  // Handle backend connection issues
  useEffect(() => {
    const handleConnectionIssue = () => {
      if (isLoading && memories.length === 0) {
        const timeoutId = setTimeout(() => {
          if (isLoading && memories.length === 0) {
            setOfflineMode(true);
            toast({
              title: "Connection Issue",
              description: "Using sample data while trying to connect to server.",
            });
          }
        }, 3000);
        
        return () => clearTimeout(timeoutId);
      }
    };
    
    handleConnectionIssue();
  }, [isLoading, memories, toast]);
  
  // Retry connection to backend
  const handleRetryConnection = () => {
    setOfflineMode(false);
    fetchMemories();
    toast({
      title: "Reconnecting...",
      description: "Attempting to reconnect to the server.",
    });
  };
  
  // Get all unique tags from memories
  const memoriesToUse = offlineMode ? mockMemories : memories;
  
  const allTags = Array.from(
    new Set(memoriesToUse.flatMap((memory) => memory.tags))
  ).sort();
  
  // Filter memories based on search term
  const filteredMemories = memoriesToUse.filter((memory) => {
    const matchesSearch = searchTerm 
      ? memory.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        memory.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        memory.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      : true;
      
    const matchesTag = filterTag 
      ? memory.tags.includes(filterTag) 
      : true;
      
    return matchesSearch && matchesTag;
  });
  
  // Sort memories based on selected option
  const sortedMemories = [...filteredMemories].sort((a, b) => {
    if (sortOption === 'latest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortOption === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else if (sortOption === 'popular') {
      return b.likes.length - a.likes.length;
    }
    return 0;
  });
  
  // Apply placeholder images to memories without images
  const memoriesWithImages = sortedMemories.map(memory => {
    // Make sure ALL memories have images by assigning placeholders when needed
    if (!memory.image) {
      return { ...memory, image: getRandomPlaceholder() };
    }
    return memory;
  });
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };
  
  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterTag('');
    fetchMemories();
  };
  
  const handleLoadMore = () => {
    if (currentPage < totalPages) {
      fetchMemories(currentPage + 1);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-accent/5 to-background"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>
      
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Feed - Left Column */}
            <div className="lg:col-span-8 space-y-8">
              {/* Hero Header Section */}
              <div className="relative">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                      Live Feed
                    </div>
                    <h1 className="text-5xl sm:text-6xl memory-hero-title leading-tight">
                      Memories Feed
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-md">
                      Discover and share your precious moments with the world
                    </p>
                  </div>
                  {isAuthenticated && (
                    <Link to="/create" className="flex-shrink-0">
                      <Button className="memory-btn flex items-center gap-2 text-base">
                        <PlusCircle size={22} className="animate-pulse" />
                        <span>Create Memory</span>
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
              
              {/* Stories Section */}
              <div className="glass-effect rounded-3xl p-5 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg font-display">Stories</h3>
                  <span className="text-xs text-muted-foreground">Swipe to explore →</span>
                </div>
                <div className="flex items-center gap-5 overflow-x-auto pb-2 scrollbar-hide">
                  <div className="flex-shrink-0 text-center group cursor-pointer">
                    <div className="story-circle flex items-center justify-center relative">
                      <div className="w-14 h-14 bg-background rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <PlusCircle className="text-primary" size={28} />
                      </div>
                    </div>
                    <p className="text-xs mt-2 font-semibold text-primary">Add Story</p>
                  </div>
                  {memoriesToUse.slice(0, 10).map((memory, idx) => (
                    <div key={`story-${idx}`} className="flex-shrink-0 text-center group cursor-pointer">
                      <div className="story-circle flex items-center justify-center relative">
                        <div className="w-14 h-14 bg-card rounded-full overflow-hidden border-2 border-background group-hover:border-primary transition-colors">
                          <img 
                            src={memory.image || getRandomPlaceholder()} 
                            alt={memory.creatorName} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          />
                        </div>
                      </div>
                      <p className="text-xs mt-2 font-medium truncate max-w-[64px]">{memory.creatorName}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Search and Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 group">
                  <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                  <Input
                    placeholder="Search memories, tags, or creators..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="pl-12 h-14 rounded-2xl border-2 font-medium text-base bg-background/50 backdrop-blur-sm"
                  />
                </div>
                
                <div className="flex gap-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="flex items-center gap-2 rounded-2xl px-5 h-14 font-semibold border-2 hover:border-primary transition-all">
                        <Filter size={18} />
                        <span className="hidden sm:inline">{filterTag ? `#${filterTag}` : 'Tags'}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto w-48">
                      <DropdownMenuLabel>Filter by Tag</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuRadioGroup value={filterTag} onValueChange={setFilterTag}>
                        <DropdownMenuRadioItem value="">All Tags</DropdownMenuRadioItem>
                        {allTags.map(tag => (
                          <DropdownMenuRadioItem key={tag} value={tag}>#{tag}</DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="rounded-2xl px-5 h-14 font-semibold border-2 hover:border-primary transition-all">
                        Sort
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuRadioGroup value={sortOption} onValueChange={setSortOption}>
                        <DropdownMenuRadioItem value="latest">Latest</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="oldest">Oldest</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="popular">Most Liked</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {offlineMode && (
                    <Button 
                      variant="outline" 
                      onClick={handleRetryConnection} 
                      className="flex items-center gap-2 rounded-2xl h-14 px-5 font-semibold border-2 hover:border-primary transition-all"
                    >
                      <RefreshCw size={18} />
                    </Button>
                  )}
                </div>
              </div>

              {/* Status banner for offline mode */}
              {offlineMode && (
                <div className="glass-effect border-2 border-amber-300 dark:border-amber-600 rounded-3xl p-5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                        <RefreshCw className="text-amber-600 dark:text-amber-400" size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-amber-800 dark:text-amber-200">Viewing sample data</p>
                        <p className="text-sm text-amber-700 dark:text-amber-300">Having trouble connecting. Showing placeholder content.</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleRetryConnection} 
                      className="shrink-0 rounded-2xl border-2 font-semibold hover:border-amber-500 transition-all"
                    >
                      Try again
                    </Button>
                  </div>
                </div>
              )}

              {/* Memories Feed */}
              {isLoading && memoriesWithImages.length === 0 ? (
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="memory-card animate-pulse-light">
                      <div className="p-5 flex items-center gap-3">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-28 rounded mb-2" />
                          <Skeleton className="h-3 w-20 rounded" />
                        </div>
                      </div>
                      <Skeleton className="h-80" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-6 w-3/4 rounded" />
                        <Skeleton className="h-4 w-full rounded" />
                        <Skeleton className="h-4 w-5/6 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : memoriesWithImages.length > 0 ? (
                <div className="space-y-8">
                  {memoriesWithImages.map((memory, index) => (
                    <Link 
                      key={memory.id} 
                      to={offlineMode ? "#" : `/memory/${memory.id}`} 
                      className="block animate-fade-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <MemoryCard memory={memory} showActions={!offlineMode} />
                    </Link>
                  ))}
                  
                  {!offlineMode && currentPage < totalPages && !searchTerm && !filterTag && (
                    <div className="flex justify-center mt-10">
                      <Button 
                        className="memory-btn px-10 py-4 text-base"
                        onClick={handleLoadMore}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <span className="flex items-center gap-2">
                            <RefreshCw className="animate-spin" size={20} />
                            Loading...
                          </span>
                        ) : (
                          'Load More Memories'
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-24 px-4">
                  <div className="inline-flex items-center justify-center w-32 h-32 rounded-full mb-6 relative animate-float">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-2xl"></div>
                    <div className="relative w-28 h-28 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                      <PlusCircle size={56} className="text-white animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-4xl font-bold mb-3 font-display">No memories found</h2>
                  <p className="text-muted-foreground mb-10 max-w-lg mx-auto text-lg">
                    {searchTerm || filterTag 
                      ? "No memories match your search criteria. Try adjusting your filters to discover more moments."
                      : "Be the first to share your precious moments and inspire the world!"}
                  </p>
                  {isAuthenticated ? (
                    <Link to="/create">
                      <Button className="memory-btn text-lg">
                        <PlusCircle size={24} />
                        Create Your First Memory
                      </Button>
                    </Link>
                  ) : (
                    <Link to="/login">
                      <Button className="memory-btn text-lg">
                        Login to Share Memories
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </div>
            
            {/* Right Sidebar - Trending & Suggestions */}
            <aside className="hidden lg:block lg:col-span-4 space-y-6">
              {/* Trending Tags */}
              <div className="sidebar-widget sticky top-24">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xl font-bold font-display flex items-center gap-2">
                    <span className="memory-text-gradient">🔥 Trending</span>
                  </h3>
                  <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">TOP 8</span>
                </div>
                <div className="space-y-2">
                  {allTags.slice(0, 8).map((tag, index) => (
                    <div 
                      key={tag} 
                      className="trending-tag group"
                      onClick={() => setFilterTag(tag)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xs">
                          {index + 1}
                        </div>
                        <span className="font-semibold">#{tag}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          {Math.floor(Math.random() * 50 + 10)}K
                        </span>
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      </div>
                    </div>
                  ))}
                </div>
                {allTags.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No tags yet. Create a memory to add tags!
                  </p>
                )}
              </div>
              
              {/* Quick Stats */}
              <div className="sidebar-widget">
                <h3 className="text-xl font-bold mb-5 font-display">Community Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-primary/10 to-accent/10 hover:scale-105 transition-transform cursor-pointer">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground block">Total Memories</span>
                      <span className="text-3xl font-black text-primary font-display">{memoriesWithImages.length}</span>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <span className="text-2xl">📸</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-accent/10 to-primary/10 hover:scale-105 transition-transform cursor-pointer">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground block">Active Tags</span>
                      <span className="text-3xl font-black text-primary font-display">{allTags.length}</span>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                      <span className="text-2xl">🏷️</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-gradient-to-r from-primary/10 to-accent/10 hover:scale-105 transition-transform cursor-pointer">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground block">Total Likes</span>
                      <span className="text-3xl font-black text-primary font-display">
                        {memoriesWithImages.reduce((acc, m) => acc + m.likes.length, 0)}
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <span className="text-2xl">❤️</span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
