import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './redux';
import { setFocusDepth } from '../store/graphSlice';

export const useViewportFocus = () => {
  const dispatch = useAppDispatch();
  const { focusDepth } = useAppSelector(state => state.graph);

  const handleScroll = useCallback((deltaY: number) => {
    const sensitivity = 0.001;
    const newFocusDepth = Math.max(0, Math.min(1, focusDepth + deltaY * sensitivity));
    dispatch(setFocusDepth(newFocusDepth));
  }, [focusDepth, dispatch]);

  return { focusDepth, handleScroll };
};

