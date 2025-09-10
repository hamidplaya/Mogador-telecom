import { useState, useCallback } from "react";
import { debounce } from "lodash";

export default function useCrudHandlers({ fetchItems, deleteItem, searchItems, defaultPerPage = 10 }) {
  const [perPage, setPerPage] = useState(defaultPerPage);
  const [mode, setMode] = useState("add");
  const [editedItem, setEditedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [itemIdToDelete, setItemIdToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePageChange = useCallback(async (newPage) => {
    setMode("add");
    setIsLoading(true);
    await fetchItems(newPage, perPage);
    setIsLoading(false);
  }, [fetchItems, perPage]);

  const handlePerPageChange = useCallback(async (e) => {
    const value = parseInt(e.target.value, 10);
    setMode("add");
    setPerPage(value);
    setIsLoading(true);
    await fetchItems(1, value);
    setIsLoading(false);
  }, [fetchItems]);

  const handleTrashClick = useCallback((id) => {
    setMode("add");
    setItemIdToDelete(id);
    setShowModal(true);
  }, []);

  const confirmDelete = () => {
    deleteItem(itemIdToDelete);
    setShowModal(false);
    setItemIdToDelete(null);
  };

  const cancelDelete = () => {
    setShowModal(false);
    setItemIdToDelete(null);
  };

  const handleEdit = (e, item) => {
    e.preventDefault();
    setMode("edit");
    setEditedItem(item);
  };

  const searchChange = useCallback(
    debounce(async (term) => {
      setIsLoading(true);
      if (term.length > 2) {
        await searchItems(term, 1, perPage);
      } else if (term.length === 0) {
        await fetchItems(1, perPage);
      }
      setIsLoading(false);
    }, 300),
    [searchItems, fetchItems, perPage]
  );

  const handleSearchChange = (e) => {
    setMode("add");
    searchChange(e.target.value.trim());
  };

  return {
    perPage,
    mode,
    editedItem,
    showModal,
    isLoading,
    itemIdToDelete,
    handlePageChange,
    handlePerPageChange,
    handleTrashClick,
    confirmDelete,
    cancelDelete,
    handleEdit,
    handleSearchChange,
    setMode, // قد تحتاجها لإلغاء التعديل
  };
}
