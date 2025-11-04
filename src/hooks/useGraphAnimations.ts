import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './redux';
import { calculateAllNodeSizes } from '../utils/sizeCalculator';
import { updateNode } from '../store/graphSlice';

export const useGraphAnimations = () => {
  const dispatch = useAppDispatch();
  const { nodes, focusDepth } = useAppSelector(state => state.graph);

  useEffect(() => {
    // Calculate sizes for all nodes based on focus depth
    const sizes = calculateAllNodeSizes(nodes, focusDepth);
    
    // Update node sizes in Redux
    sizes.forEach((size, nodeId) => {
      const sizeFactor = size / 120; // Normalize to 0-1 scale
      dispatch(updateNode({ id: nodeId, updates: { size: sizeFactor } }));
    });
  }, [nodes, focusDepth, dispatch]);
};

