const User = require('../models/User');
const Groups = require('../models/Groups');
const utils = require('../helpers/utils');
const moment = require('moment');
const { validationResult } = require('express-validator');

const renderUser = async (req, res) => {
  try{
    let {status} = req.params;
    let {search, sortField = "username", sortOrder = "asc", group, page} = req.query;

    // QUERY FOR SEARCH AND STATUS
    const query = {
      ...(status && (status === "active" || status === "inactive") && { status }),
      ...(search && {username: {$regex: search, $options: "i"}}),
      ...(group && {group})
    };

    // SORT OPTIONS
    const sortOptions = {}
    if(sortField) {
      sortOptions[sortField] = sortOrder === "asc" ? 1 : -1;
    }

    // PAGINATION
    const pagination = {
      totalItemsPerPage: 3,
      currentPage: Math.max(parseInt(page) || 1, 1)
    }
    const totalItems = await User.countDocuments(query);
    pagination.totalPages = Math.ceil(totalItems / pagination.totalItemsPerPage);

    // Đảm bảo currentPage không vượt quá totalPages
    pagination.currentPage = Math.min(pagination.currentPage, pagination.totalPages || 1);

    pagination.startItem = (pagination.currentPage - 1) * pagination.totalItemsPerPage + 1;
    pagination.endItem = Math.min(pagination.startItem + pagination.totalItemsPerPage - 1, totalItems);

    // STATUS FILTER HELPER
    const statusFilter = await utils.createStatusFilter(User, "user", status);

    const users = await User
      .find(query)
      .populate('group')
      .sort(sortOptions)
      .skip((pagination.currentPage - 1) * pagination.totalItemsPerPage)
      .limit(pagination.totalItemsPerPage);

    const groups = await Groups.find({});

    res.render('admin/user', {
      title: "User Management",
      layout: "layouts/admin-layout",
      statusFilter,
      users,
      currentStatus: status || "all",
      search,
      sortField,
      sortOrder,
      selectedGroup: group || "",
      groups,
      pagination: {
        ...pagination,
        totalItems
      }
    })
  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const renderForm = async (req, res) => {
  try{
    let title = "Add new user";
    let action = "/admin/user/add";
    let buttonText = "Add User";
    let item = {
      username: "",
      password: "",
      email: "",
      fullName: "",
      status: "active",
      group: ""
    }

    if(req.params.id){
      const id = req.params.id;
      const existingUser = await User.findById({_id: id});
      if(!existingUser) return res.redirect('/admin/user');

      item = existingUser;
      title = "Edit User";
      action = `/admin/user/edit/${id}`;
      buttonText = "Update User";
    }

    const groups = await Groups.find({});

    res.render("admin/userForm", {
      title,
      action,
      buttonText,
      item,
      groups,
      layout: "layouts/admin-layout"
    })
  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const addUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }

  try{  
    const {username, password, fullName, email, group, status} = req.body;
    const avatar = req.file;    

    console.log(avatar);

    const newUser = new User({
      username,
      password,
      fullName,
      email,
      group,
      status,
      avatar: avatar ? `/uploads/products/${avatar.filename}` : null,
      created: {
        user_id: "123",
        user_name: "admin",
        time: moment(new Date()).format('hh:mm DD/MM/YYYY')
      }
    });

    await newUser.save();

    req.flash('success_msg', 'Thêm mới user thành công');
    res.redirect('/admin/user');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const editUser = async (req, res) => {
  const errors = validationResult(req);

  if(!errors.isEmpty()){
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }

  try{
    const {username, password, fullName, email, group, status} = req.body;
    const { id } = req.params;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        username, password, fullName, email, group, status,
        avatar: avatar ? `/uploads/users/${avatar.filename}` : null,
        modified : {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
      {new: true}
    )

    if(!updatedUser){
      return res.status(400).send("User not found!");
    }

    req.flash('success_msg', 'Cập nhật user thành công');
    res.redirect('/admin/user');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeStatus = async(req, res) => {
  try {
    const {id, currentStatus} = req.params;

    const status = currentStatus === "active" ? "inactive" : "active";

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
      {new: true}
    )

    if(!updatedUser){
      return res.status(404).send('Item not found!');
    }

    req.flash('success_msg', 'Cập nhật trạng thái thành công');
    res.redirect('/admin/user');
  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeMultipleStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const { selectedItems } = req.body;

    if(!selectedItems || selectedItems.length === 0){
      return res.status(400).send({message: "No products selected"});
    }

    const result = await User.updateMany(
      {_id: {$in: selectedItems}},
      {
        status: status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
    )

    if (result.modifiedCount === 0) {
      return res.status(404).send({ message: "No products updated" });
    }

    req.flash('success_msg', 'Cập nhật nhiều trạng thái thành công');
    res.redirect('/admin/user');

  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedUser = await User.findByIdAndDelete(id);

    if(!deletedUser) {
      return res.status(404).send("User not found!");
    }

    req.flash('success_msg', 'Xóa thành công');
    res.redirect('/admin/user');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteMultipleUser = async (req, res) => {
  try {
    const { selectedItems } = req.body;

    if(!selectedItems || selectedItems.length === 0){
      return res.status(400).send({message: "No products selected for deletion"});
    }

    const deletedUser = await User.deleteMany(
      {_id: {$in: selectedItems}}
    );

    if(deletedUser.deletedCount === 0){
      return res.status(400).send({message: "No products found to delete"});
    }

    req.flash('success_msg', 'Xóa nhiều sản phẩm thành công');

    res.redirect('/admin/user');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

module.exports = {
  renderUser,
  renderForm,
  addUser,
  editUser,
  changeStatus,
  deleteUser,
  changeMultipleStatus,
  deleteMultipleUser
}