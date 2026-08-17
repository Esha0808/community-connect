
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageSquare, Trash, Edit, Share2, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Memory, useMemory } from '@/context/MemoryContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';

interface MemoryCardProps {
  memory: Memory;
  showActions?: boolean;
}

export function MemoryCard({ memory, showActions = true }: MemoryCardProps) {
  const { likeMemory, addComment, deleteMemory } = useMemory();
  const { user, isAuthenticated } = useAuth();
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  const isLiked = user ? memory.likes.includes(user.id) : false;
  const canDelete = user && memory.creatorId === user.id;
  
  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    likeMemory(memory.id);
  };
  
  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (comment.trim()) {
      addComment(memory.id, comment);
      setComment('');
    }
  };
  
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    deleteMemory(memory.id);
    setIsDeleteDialogOpen(false);
  };

  const toggleComments = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowComments(!showComments);
  };

  const handleImageError = () => {
    console.log("Image failed to load:", memory.image);
    setImageError(true);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: memory.title,
        text: memory.description,
        url: window.location.origin + `/memory/${memory.id}`
      });
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
  };

  return (
    <Card className="memory-card border-0">
      <CardHeader className="space-y-0 p-5">
        <div className="flex justify-between items-center">
          <Link 
            to={`/profile/${memory.creatorName}`} 
            className="flex items-center gap-3 group"
            onClick={(e) => e.stopPropagation()}
          >
            <Avatar className="h-12 w-12 ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all">
              <AvatarImage src={memory.creatorImage} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white font-semibold">
                {memory.creatorName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="text-left">
              <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">{memory.creatorName}</h3>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(memory.createdAt), { addSuffix: true })}
              </p>
            </div>
          </Link>
          
          {canDelete && showActions && (
            <div className="flex gap-1">
              <Link 
                to={`/edit/${memory.id}`} 
                onClick={(e) => e.stopPropagation()}
                className="text-gray-500 hover:text-primary transition-colors"
              >
                <Button 
                  variant="ghost" 
                  size="icon"
                >
                  <Edit size={18} />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-gray-500 hover:text-red-500"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDeleteDialogOpen(true);
                }}
              >
                <Trash size={18} />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      {memory.image && !imageError && (
        <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-primary/5 to-accent/5">
          <img 
            src={memory.image} 
            alt={memory.title} 
            className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
            onError={handleImageError}
          />
        </div>
      )}
      
      <CardContent className="p-5 pt-4 space-y-4">
        <Link to={`/memory/${memory.id}`} className="block group">
          <h2 className="text-2xl font-bold group-hover:text-primary transition-colors mb-2">{memory.title}</h2>
        </Link>
        <p className="text-muted-foreground line-clamp-3 leading-relaxed">{memory.description}</p>
        
        {memory.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {memory.tags.map((tag) => (
              <Badge key={tag} className="memory-tag border-0">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      
      {showActions && (
        <CardFooter className="flex flex-col p-5 pt-0 space-y-4">
          <div className="flex items-center justify-between w-full border-t pt-4">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost"
                size="sm" 
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-full hover:bg-accent transition-all", 
                  isLiked ? "text-primary" : "text-muted-foreground"
                )}
                onClick={handleLike}
                disabled={!isAuthenticated}
              >
                <Heart size={22} className={cn("transition-all", isLiked ? "fill-primary scale-110" : "")} />
                <span className="font-semibold">{memory.likes.length}</span>
              </Button>
              
              <Button 
                variant="ghost"
                size="sm" 
                className="flex items-center gap-2 px-3 py-2 rounded-full text-muted-foreground hover:bg-accent hover:text-primary transition-all"
                onClick={toggleComments}
              >
                <MessageSquare size={22} />
                <span className="font-semibold">{memory.comments.length}</span>
              </Button>
            </div>
            
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost"
                size="sm" 
                className="p-2 rounded-full text-muted-foreground hover:bg-accent hover:text-primary transition-all"
                onClick={handleShare}
              >
                <Share2 size={22} />
              </Button>
              
              <Button 
                variant="ghost"
                size="sm" 
                className={cn(
                  "p-2 rounded-full transition-all",
                  isBookmarked ? "text-primary" : "text-muted-foreground hover:bg-accent hover:text-primary"
                )}
                onClick={handleBookmark}
              >
                <Bookmark size={22} className={isBookmarked ? "fill-primary" : ""} />
              </Button>
            </div>
          </div>
          
          {showComments && (
            <div className="w-full space-y-4 animate-fade-in">
              {memory.comments.length > 0 && (
                <div className="space-y-3 max-h-60 overflow-y-auto px-1">
                  {memory.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3 items-start">
                      <Avatar className="h-8 w-8 ring-2 ring-primary/10">
                        <AvatarImage src={comment.userImage} />
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-xs font-semibold">
                          {comment.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-accent/30 rounded-2xl px-4 py-2.5 text-sm flex-1">
                        <div className="font-semibold text-xs mb-1">{comment.username}</div>
                        <div className="text-foreground">{comment.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {isAuthenticated ? (
                <form onSubmit={handleSubmitComment} className="flex gap-2">
                  <Input
                    placeholder="Add a thoughtful comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="flex-1 h-11 rounded-xl"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Button 
                    type="submit" 
                    size="sm" 
                    className="rounded-xl px-5 h-11"
                    disabled={!comment.trim()}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Post
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  <Link to="/login" className="text-primary hover:underline font-medium" onClick={(e) => e.stopPropagation()}>
                    Login to comment
                  </Link>
                </p>
              )}
            </div>
          )}
        </CardFooter>
      )}

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Delete Memory</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to delete this memory? This action cannot be undone.</p>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDeleteDialogOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export default MemoryCard;
