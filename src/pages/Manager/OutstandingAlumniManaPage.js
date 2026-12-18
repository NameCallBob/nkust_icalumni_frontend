import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import {
  Award,
  ArrowDownAZ,
  ArrowUpNarrowWide,
  ArrowDownWideNarrow,
  ArrowUpDown,
  Plus,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
} from "lucide-react";
import Axios from "common/Axios";
import AddOutstandingAlumniModal from "components/Manage/OutstandingAlumniMana/OutstandingAlumniModal";
import EditOutstandingAlumniModal from "components/Manage/OutstandingAlumniMana/EditOutstandingAlumniModal";
import { Button, Badge, PageHeader, Toolbar, DataTable, EmptyState, PageGroup, PageButton, MenuPanel, MenuItem, Switch } from 'ui';

const OutstandingAlumniManaPage = () => {
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [sortField, setSortField] = useState("sort_order");
  const [sortDirection, setSortDirection] = useState("asc");
  const alumniPerPage = 5;

  useEffect(() => {
    fetchAlumniList();
  }, []);

  const fetchAlumniList = async () => {
    setLoading(true);
    try {
      const res = await Axios().get("member/school-outstanding-alumni/");
      setAlumniList(res.data.results || []);
    } catch (err) {
      toast.error("無法載入資料，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAlumni = async (data) => {
    try {
      await Axios().post("member/school-outstanding-alumni/", data);
      toast.success("新增成功");
      setShowAddModal(false);
      fetchAlumniList();
    } catch (err) {
      toast.error("新增失敗，請稍後再試");
    }
  };

  const handleEditAlumni = async (data) => {
    try {
      await Axios().patch(`member/school-outstanding-alumni/${data.id}/`, data);
      toast.success("更新成功");
      setShowEditModal(false);
      fetchAlumniList();
    } catch (err) {
      toast.error("更新失敗，請稍後再試");
    }
  };

  const toggleFeatured = async (alumni) => {
    try {
      await Axios().patch(`/member/school-outstanding-alumni/${alumni.id}/`, {
        is_featured: !alumni.is_featured,
      });
      toast.success(`已${alumni.is_featured ? "取消" : "設置"}展示於官網`);
      fetchAlumniList();
    } catch (err) {
      toast.error("無法更新展示狀態");
    }
  };

  const handleDeleteAlumni = (id) => {
    if (window.confirm("確定要刪除此傑出校友嗎？")) {
      Axios()
        .delete(`/member/school-outstanding-alumni/${id}/`)
        .then(() => {
          toast.success("刪除成功");
          fetchAlumniList();
        })
        .catch((err) => {
          toast.error("刪除失敗，請稍後再試");
        });
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const moveUp = async (index) => {
    if (index === 0) return;

    const newList = [...sortedAlumni];
    [newList[index], newList[index - 1]] = [newList[index - 1], newList[index]];

    try {
      await updateOrder(newList);
      toast.success("順序已更新");
    } catch (err) {
      toast.error("更新順序失敗");
    }
  };

  const moveDown = async (index) => {
    if (index === sortedAlumni.length - 1) return;

    const newList = [...sortedAlumni];
    [newList[index], newList[index + 1]] = [newList[index + 1], newList[index]];

    try {
      await updateOrder(newList);
      toast.success("順序已更新");
    } catch (err) {
      toast.error("更新順序失敗");
    }
  };

  const updateOrder = async (newList) => {
    const updates = newList.map((item, index) => ({
      id: item.id,
      sort_order: index + 1,
    }));

    await Promise.all(
      updates.map((update) =>
        Axios().patch(`member/school-outstanding-alumni/${update.id}/`, {
          sort_order: update.sort_order,
        })
      )
    );

    fetchAlumniList();
  };

  const sortedAlumni = [...alumniList].sort((a, b) => {
    if (sortField === "name") {
      return sortDirection === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else if (sortField === "sort_order") {
      const orderA = a.sort_order ?? 999;
      const orderB = b.sort_order ?? 999;
      return sortDirection === "asc" ? orderA - orderB : orderB - orderA;
    } else if (sortField === "is_featured") {
      return sortDirection === "asc"
        ? (a.is_featured ? 1 : 0) - (b.is_featured ? 1 : 0)
        : (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    }
    return 0;
  });

  const indexOfLastAlumni = currentPage * alumniPerPage;
  const indexOfFirstAlumni = indexOfLastAlumni - alumniPerPage;
  const currentAlumni = sortedAlumni.slice(indexOfFirstAlumni, indexOfLastAlumni);
  const totalPages = Math.ceil(sortedAlumni.length / alumniPerPage);

  const getSortIcon = (field) => {
    if (sortField === field) {
      return sortDirection === "asc" ? (
        <ArrowUpNarrowWide className="ml-1 inline-block h-3.5 w-3.5" />
      ) : (
        <ArrowDownWideNarrow className="ml-1 inline-block h-3.5 w-3.5" />
      );
    }
    return <ArrowUpDown className="ml-1 inline-block h-3.5 w-3.5 text-fg-subtle" />;
  };

  const sortLabel =
    sortField === "name" ? "姓名" : sortField === "sort_order" ? "順序" : "展示狀態";

  const columns = [
    {
      key: "sort_order",
      header: "順序",
      className: "text-center w-20",
      render: (row, i) => (
        <Badge variant="primary" soft={false}>
          {row.sort_order ?? indexOfFirstAlumni + i + 1}
        </Badge>
      ),
    },
    {
      key: "name",
      header: (
        <button
          type="button"
          className="inline-flex items-center font-medium hover:text-brand"
          onClick={() => handleSort("name")}
        >
          名稱 {getSortIcon("name")}
        </button>
      ),
      render: (row) => <span className="font-medium text-fg">{row.name}</span>,
    },
    {
      key: "highlight",
      header: "摘要",
      render: (row) => (
        <span className="block max-w-xs truncate text-fg-muted md:max-w-[260px]">
          {row.highlight}
        </span>
      ),
    },
    {
      key: "is_featured",
      header: (
        <button
          type="button"
          className="inline-flex items-center font-medium hover:text-brand"
          onClick={() => handleSort("is_featured")}
        >
          展示於官網 {getSortIcon("is_featured")}
        </button>
      ),
      className: "text-center",
      render: (row) => (
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <Switch
            type="checkbox"
            checked={row.is_featured}
            onChange={() => toggleFeatured(row)}
          />
          <Badge variant={row.is_featured ? "success" : "neutral"}>
            {row.is_featured ? "展示中" : "未展示"}
          </Badge>
        </label>
      ),
    },
    {
      key: "reorder",
      header: "排序調整",
      className: "text-center",
      render: (row, i) => {
        const globalIndex = indexOfFirstAlumni + i;
        return (
          <div className="inline-flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => moveUp(globalIndex)}
              disabled={globalIndex === 0}
              title="向上移動"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => moveDown(globalIndex)}
              disabled={globalIndex === sortedAlumni.length - 1}
              title="向下移動"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "操作",
      className: "text-center",
      render: (row) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditData(row);
              setShowEditModal(true);
            }}
          >
            <Pencil className="mr-1 inline-block h-4 w-4" /> 編輯
          </Button>
          <Button
            variant="error"
            size="sm"
            onClick={() => handleDeleteAlumni(row.id)}
          >
            <Trash2 className="mr-1 inline-block h-4 w-4" /> 刪除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="傑出校友管理"
        subtitle="管理傑出校友資料並設置展示順序與狀態"
        icon={<Award className="h-5 w-5" />}
        actions={
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            <Plus className="mr-1.5 inline-block h-4 w-4" /> 新增傑出校友
          </Button>
        }
      />

      <Toolbar
        left={
          <div className="group relative">
            <Button as="label" variant="outline" size="sm" tabIndex={0} id="dropdown-basic">
              <ArrowDownAZ className="h-4 w-4" />
              排序：{sortLabel}
            </Button>
            <MenuPanel
              tabIndex={0}
              className="absolute left-0 top-full z-nav hidden w-52 group-focus-within:block"
            >
              <MenuItem className="p-0">
                <button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleSort("sort_order")}>
                  依順序排序
                </button>
              </MenuItem>
              <MenuItem className="p-0">
                <button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleSort("name")}>
                  依姓名排序
                </button>
              </MenuItem>
              <MenuItem className="p-0">
                <button type="button" className="w-full px-3 py-2 text-left" onClick={() => handleSort("is_featured")}>
                  依展示狀態排序
                </button>
              </MenuItem>
            </MenuPanel>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={currentAlumni}
        rowKey={(row) => row.id}
        loading={loading}
        empty={<EmptyState title="尚無傑出校友資料" description="點擊右上角新增傑出校友。" />}
      />

      {!loading && totalPages > 1 && (
        <PageGroup className="flex justify-center mt-6">
          <PageButton
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            «
          </PageButton>
          {[...Array(totalPages)].map((_, index) => (
            <PageButton
              type="button"
              key={index + 1}
              active={index + 1 === currentPage}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </PageButton>
          ))}
          <PageButton
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            »
          </PageButton>
        </PageGroup>
      )}

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <AddOutstandingAlumniModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddAlumni}
      />

      {editData && (
        <EditOutstandingAlumniModal
          show={showEditModal}
          onClose={() => setShowEditModal(false)}
          data={editData}
          onSubmit={handleEditAlumni}
        />
      )}
    </div>
  );
};

export default OutstandingAlumniManaPage;
