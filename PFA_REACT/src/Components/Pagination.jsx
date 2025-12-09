import React from 'react';
import { Pagination as BootstrapPagination } from 'react-bootstrap';

const PaginationComponent = ({ 
  currentPage, 
  totalPages, 
  totalElements, 
  itemsPerPage, 
  onPageChange 
}) => {
  // Generate pagination items
  const renderPaginationItems = () => {
    let items = [];
    
    // Add "Previous" button
    items.push(
      <BootstrapPagination.Prev 
        key="prev" 
        onClick={() => onPageChange(Math.max(0, currentPage - 1))}
        disabled={currentPage === 0}
      />
    );
    
    // Add page numbers
    // Show first page
    if (currentPage > 2) {
      items.push(
        <BootstrapPagination.Item key={0} onClick={() => onPageChange(0)}>
          1
        </BootstrapPagination.Item>
      );
      if (currentPage > 3) {
        items.push(<BootstrapPagination.Ellipsis key="ellipsis1" />);
      }
    }
    
    // Show pages around current page
    for (let i = Math.max(0, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      items.push(
        <BootstrapPagination.Item 
          key={i} 
          active={i === currentPage}
          onClick={() => onPageChange(i)}
        >
          {i + 1}
        </BootstrapPagination.Item>
      );
    }
    
    // Show last page
    if (currentPage < totalPages - 3) {
      if (currentPage < totalPages - 4) {
        items.push(<BootstrapPagination.Ellipsis key="ellipsis2" />);
      }
      items.push(
        <BootstrapPagination.Item 
          key={totalPages - 1} 
          onClick={() => onPageChange(totalPages - 1)}
        >
          {totalPages}
        </BootstrapPagination.Item>
      );
    }
    
    // Add "Next" button
    items.push(
      <BootstrapPagination.Next 
        key="next" 
        onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
        disabled={currentPage === totalPages - 1}
      />
    );
    
    return items;
  };

  return (
    <>
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <BootstrapPagination>{renderPaginationItems()}</BootstrapPagination>
        </div>
      )}
      
      {/* Page info */}
      <div className="text-center mt-2">
        <small className="text-muted">
          Affichage de {Math.min(itemsPerPage, totalElements - currentPage * itemsPerPage)} éléments sur {totalElements} - 
          Page {currentPage + 1} sur {totalPages}
        </small>
      </div>
    </>
  );
};

export default PaginationComponent;