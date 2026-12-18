import React from 'react';
import RWDTable from '../../components/RWDTable';
import useRWD from '../../hooks/useRWD';
import { Button } from 'ui';

const RWDTableDemo = () => {
  const { getContainerStyle, getFontSize } = useRWD();

  // Sample data for the table
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
  ];

  const data = [
    { id: 1, name: 'John Doe', email: 'john.doe@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', role: 'User' },
    { id: 3, name: 'Peter Jones', email: 'peter.jones@example.com', role: 'User' },
    { id: 4, name: 'Susan Williams', email: 'susan.w@example.com', role: 'Editor' },
    { id: 5, name: 'David Brown', email: 'david.b@example.com', role: 'Guest' },
  ];

  // Optional: Render action buttons
  const renderActions = (row) => (
    <>
      <Button
        variant="outline"
        size="sm"
        className="ml-[5px]"
        onClick={() => alert(`編輯 ${row.name}`)}
      >
        Edit
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="ml-[5px]"
        onClick={() => alert(`刪除 ${row.name}`)}
      >
        Delete
      </Button>
    </>
  );

  return (
    <div style={getContainerStyle()}>
      <h1 className="mb-5" style={{ fontSize: getFontSize('h1') }}>
        RWD Table Demo
      </h1>
      <p className="mb-[30px]" style={{ fontSize: getFontSize('body') }}>
        This table displays as a standard table on desktop and as a card list on mobile devices.
      </p>
      <RWDTable columns={columns} data={data} renderActions={renderActions} />
    </div>
  );
};

export default RWDTableDemo;
