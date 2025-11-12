const Groups = require('../models/Groups');
const utils = require('../helpers/utils');
const { validationResult } = require('express-validator');
const moment = require('moment');

const renderGroup = async (req, res) => {
  try{
    const {status} = req.params;
    let {search, page, sortField = "name", sortOrder = "asc"} = req.query;

    // QUERY FOR STATUS AND SEARCH
    const query = {
      ...(status && (status === "active" || status === "inactive") && {status}),
      ...(search && { name: { $regex: search, $options: "i" } })
    };

    // SORT OPTIONS
    const sortOptions = {};
    if(sortField){
      sortOptions[sortField] = sortOrder === "asc" ? 1 : -1;
    }

    // PAGINATION
    const pagination = {
      totalItemsPerPage: 3,
      currentPage: Math.max(parseInt(page) || 1, 1)
    }

    const totalItems = await Groups.countDocuments(query);
    pagination.totalPages = Math.ceil(totalItems / pagination.totalItemsPerPage);
    
    // Đảm bảo currentPage không vượt quá totalPages
    pagination.currentPage = Math.min(pagination.currentPage, pagination.totalPages || 1);
    
    pagination.startItem = (pagination.currentPage - 1) * pagination.totalItemsPerPage + 1;
    pagination.endItem = Math.min(pagination.startItem + pagination.totalItemsPerPage - 1, totalItems);

    
    // STATUS FILTER HELPER 
    const statusFilter = await utils.createStatusFilter(Groups, "groups", status);

    const items = await Groups
      .find(query)
      .sort(sortOptions)
      .skip(pagination.totalItemsPerPage * (pagination.currentPage -1))
      .limit(pagination.totalItemsPerPage);

    res.render("admin/groups", {
      layout: "layouts/admin-layout",
      title: "Group Management",
      statusFilter,
      items,
      currentStatus: status || "all",
      search,
      sortField,
      sortOrder,
      pagination: {
        ...pagination,
        totalItems
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const renderForm = async (req, res) => {
  let title = "Add new title";
  let action = "/admin/groups/add";
  let buttonText = "Add Group";
  let item = {
    name: "",
    status: "active",
    ordering: 0,
    acp: false
  }

  if(req.params.id) {
    const id = req.params.id;

    const existingGroup = await Groups.findById({_id: id});
    if(!existingGroup) return res.redirect('/admin/groups');

    item = existingGroup;
    title = "Edit Group";
    action = `/admin/groups/edit/${id}`;
    buttonText = "Update Group"
  }
  res.render("admin/groupForm", {
    layout: "layouts/admin-layout",
    title,
    action,
    item,
    buttonText
  })
}

const addGroup = async (req, res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()){
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }

  try {
    const {name, status, ordering, acp} = req.body;
    const newGroup = new Groups({
      name,
      status,
      ordering,
      acp,
      created: {
        user_id: "123",
        user_name: "admin",
        time: moment(new Date()).format('hh:mm DD/MM/YYYY')
      }
    }) 

    await newGroup.save();

    req.flash('success_msg', 'Thêm mới sản phẩm thành công');
    res.redirect('/admin/groups');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const editGroup = async (req, res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()){
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }
  try{
    const {id} = req.params;
    let {name, status, ordering, acp} = req.body;

    if(Array.isArray(acp)){
      acp = acp[acp.length - 1];
    }
    acp = acp === 'true';
    
    const updatedGroup = await Groups.findByIdAndUpdate(
      id,
      {
        name, status, ordering, acp,
        modified: {
          user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')
        }
      }
    )
    if(!updatedGroup){
      res.status(400).send("Group not found!");
    }

    req.flash('success_msg', 'Cập nhật Group thành công');
    res.redirect('/admin/groups');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedGroup = await Groups.findByIdAndDelete(id);

    if(!deletedGroup) {
      return res.status(404).send("Product not found!");
    }

    req.flash('success_msg', 'Xóa thành công');
    res.redirect('/admin/groups');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeStatus = async (req, res) => {
  try {
    const {id, currentStatus} = req.params;

    const status = currentStatus === "active" ? "inactive" : "active";

    const updatedStatus = await Groups.findOneAndUpdate(
      {_id: id},
      {
        status,
        modified: {
          user_id: 123,
          user_name: "admin",
          time: moment(new Date()).format('hh:mm DD/MM/YYYY')
        }
      },
      {new: true}
    )

    if(!updatedStatus) {
      return res.status(404).send('Item not found!');
    }

    req.flash('success_msg', 'Cập nhật trạng thái thành công');
    res.redirect('/admin/groups');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeMultipleStatus = async (req, res) => {
  try {
    const {status} = req.params;
    const {selectedItems} = req.body;

    if(!selectedItems || selectedItems.length === 0) {
      return res.status(400).send({message: "No products selected"});
    }

  const result = await Groups.updateMany (
    {_id: {$in: selectedItems}},
    {
      status: status,
      modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
    }    
  );

  if(result.modifiedCount === 0) {
    return res.status(404).send({ message: "No products updated" });
  }

  req.flash('success_msg', 'Cập nhật nhiều trạng thái thành công');
  res.redirect('/admin/groups');

  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteMultipleGroups = async (req, res) => {
  try {
    const {selectedItems} = req.body;
    
    if(!selectedItems || selectedItems.length === 0) {
      return res.status(400).send({message: "No products selected for deletion"})
    }

    const deletedGroups = await Groups.deleteMany({_id: {$in: selectedItems}});

    if(deletedGroups.deletedCount === 0) {
      return res.status(400).send({message: "No groups found to delete"});
    }

    req.flash('success_msg', 'Xóa nhiều group thành công');

    res.redirect('/admin/groups');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
}

const changeOrderingGroup = async (req, res) => {
  try {
    const {selectedItems, ordering} = req.body;
    const filterOrdering = {};

    if(Array.isArray(selectedItems)) {
      selectedItems.forEach(id => {
        if(ordering[id] !== undefined) {
          filterOrdering[id] = ordering[id];
        }
      });
    }

    for (const id of Object.keys(filterOrdering)) {
      const value = filterOrdering[id];
      await Groups.findByIdAndUpdate(id, {
        ordering: parseInt(value),
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      });
    }

    req.flash('success_msg', 'Cập nhật ordering thành công');
    res.redirect("/admin/groups");
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
}

const toggleACP = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await Groups.findById(id);
    if(!group){
      return res.status(404).send({ message: "Group not found" });
    }

    await Groups.findByIdAndUpdate(
      id,
      {
        acp: !group.acp,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
      {new: true}
    )

    req.flash('success_msg', 'Cập nhật ACP thành công');
    res.redirect("/admin/groups");
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
}

module.exports = {
  renderGroup,
  renderForm,
  addGroup, 
  editGroup,
  changeStatus,
  deleteGroup,
  changeMultipleStatus,
  deleteMultipleGroups,
  changeOrderingGroup,
  toggleACP
}
