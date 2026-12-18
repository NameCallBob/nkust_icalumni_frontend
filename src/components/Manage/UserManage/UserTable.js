import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { Modal, Button, Toolbar, DataTable, Badge, EmptyState, MenuPanel, MenuItem, buttonClass, PageGroup, PageButton } from 'ui';

function UserTable({ users, handleShowModal, handleEdit, handlePaymentStatus, handleToggleActive, handleDelete, handlePassword }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const totalPages = Math.ceil(users.length / itemsPerPage);
  // 資料筆數減少（如刪除、篩選）時，避免停留在超出範圍的頁碼
  React.useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);
  const currentUsers = users.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (eventKey) => {
    setItemsPerPage(Number(eventKey));
    setCurrentPage(1);
  };

  const confirmDelete = (user) => {
    setSelectedUser(user);
    setShowConfirm(true);
  };

  const handleConfirmDelete = () => {
    if (selectedUser) {
      handleDelete(selectedUser.id);
      setShowConfirm(false);
      setSelectedUser(null);
    }
  };

  const columns = [
    {
      key: 'grade',
      header: '級別',
      render: (user) => (
        <span className="font-medium text-fg-muted">{user.graduate?.grade || '—'}</span>
      ),
    },
    {
      key: 'position',
      header: '職位',
      render: (user) => user.position?.title || '—',
    },
    {
      key: 'name',
      header: '姓名',
      render: (user) => <span className="font-semibold text-fg">{user.name}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      render: (user) => <span className="text-fg-muted break-all">{user.email}</span>,
    },
    {
      key: 'status',
      header: '狀態',
      render: (user) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={user.isActive ? 'success' : 'neutral'}>
            {user.isActive ? '已啟用' : '已停用'}
          </Badge>
          <Badge variant={user.is_paid ? 'primary' : 'warning'}>
            {user.is_paid ? '已付款' : '未付款'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '功能權限',
      className: 'text-right',
      render: (user) => (
        <div className="flex flex-wrap gap-1.5 md:justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleEdit(user.id)}
            title="編輯使用者資訊"
          >
            編輯
          </Button>
          <Button
            size="sm"
            variant={user.is_paid ? 'secondary' : 'success'}
            onClick={() => handlePaymentStatus(user.id, user.is_paid)}
            title={user.is_paid ? '標記為未付款' : '標記為已付款'}
          >
            {user.is_paid ? '已繳費' : '未繳費'}
          </Button>
          <Button
            size="sm"
            variant={user.isActive ? 'secondary' : 'success'}
            onClick={() => handleToggleActive(user.id, user.isActive)}
            title={user.isActive ? '停用使用者' : '啟用使用者'}
          >
            {user.isActive ? '停用' : '啟用'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handlePassword(user.id)}
            title="重設密碼"
          >
            重設密碼
          </Button>
          <Button
            size="sm"
            variant="error"
            onClick={() => confirmDelete(user)}
            title="刪除使用者"
          >
            刪除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <Toolbar
        left={
          <span className="text-sm text-fg-muted">
            共 <span className="font-semibold text-fg">{users.length}</span> 位使用者
          </span>
        }
        right={
          <div className="group relative inline-block">
            <label tabIndex={0} className={buttonClass({ variant: 'outline', size: 'sm', className: 'cursor-pointer gap-1 normal-case' })}>
              每頁顯示 {itemsPerPage} 筆
              <ChevronDown className="h-4 w-4" />
            </label>
            <MenuPanel
              tabIndex={0}
              className="absolute right-0 top-full z-10 mt-1 hidden w-32 !min-w-0 group-focus-within:block"
            >
              <MenuItem className="!p-0"><button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleItemsPerPageChange('5')}>5 筆</button></MenuItem>
              <MenuItem className="!p-0"><button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleItemsPerPageChange('10')}>10 筆</button></MenuItem>
              <MenuItem className="!p-0"><button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleItemsPerPageChange('20')}>20 筆</button></MenuItem>
            </MenuPanel>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={currentUsers}
        rowKey={(user) => user.id}
        empty={
          <EmptyState
            title="目前無資料"
            description="尚未有任何使用者資料。"
          />
        }
      />

      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <PageGroup>
            <PageButton
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </PageButton>
            {[...Array(totalPages)].map((_, index) => (
              <PageButton
              type="button"
                key={index + 1}
                active={index + 1 === currentPage}
                onClick={() => handlePageChange(index + 1)}
              >
                {index + 1}
              </PageButton>
            ))}
            <PageButton
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </PageButton>
          </PageGroup>
        </div>
      )}

      <Modal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        title="確認刪除"
        size="md"
        variant="admin"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              取消
            </Button>
            <Button variant="error" onClick={handleConfirmDelete}>
              確認刪除
            </Button>
          </>
        }
      >
        您確定要刪除使用者 <strong>{selectedUser?.name}</strong> 嗎？此操作無法恢復。
      </Modal>
    </div>
  );
}

export default UserTable;
