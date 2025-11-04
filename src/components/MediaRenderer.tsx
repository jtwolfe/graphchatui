import ReactPlayer from 'react-player';

interface MediaRendererProps {
  media: {
    type: 'image' | 'video' | 'audio' | 'file';
    url: string;
    name?: string;
    thumbnail?: string;
  };
  size?: number;
}

const MediaRenderer = ({ media, size = 200 }: MediaRendererProps) => {
  const maxSize = size * 0.8; // Leave some padding

  switch (media.type) {
    case 'image':
      return (
        <img
          src={media.url}
          alt={media.name || 'Image'}
          className="rounded-lg object-cover"
          style={{ maxWidth: maxSize, maxHeight: maxSize }}
        />
      );
    
    case 'video':
      return (
        <div style={{ width: maxSize, height: maxSize * 0.75 }}>
          <ReactPlayer
            src={media.url}
            width="100%"
            height="100%"
            controls={true}
            light={media.thumbnail || undefined}
            playing={false}
          />
        </div>
      );
    
    case 'audio':
      return (
        <div style={{ width: maxSize }}>
          <ReactPlayer
            src={media.url}
            width="100%"
            height="40px"
            controls={true}
            playing={false}
          />
        </div>
      );
    
    case 'file':
      return (
        <div className="p-2 text-center">
          <div className="text-4xl mb-2">📄</div>
          <div className="text-xs truncate" style={{ maxWidth: maxSize }}>
            {media.name || 'File'}
          </div>
        </div>
      );
    
    default:
      return null;
  }
};

export default MediaRenderer;

