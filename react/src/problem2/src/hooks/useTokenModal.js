import { useState } from 'react';

export const useTokenModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeField, setActiveField] = useState(null);

  const openModal = (field) => {
    setActiveField(field);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setActiveField(null);
  };

  return {
    isModalOpen,
    activeField,
    openModal,
    closeModal,
  };
};
