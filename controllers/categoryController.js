const utils = require('../helpers/utils');
const Category = require('../models/Category');
const slugify = require('slugify');
const moment = require('moment');
const { validationResult } = require('express-validator');

const renderCategory = async(req, res) => {
  try{
    const {status} = req.params;
    const {sortField = "name", sortOrder = "asc", search, page} = req.query;

    // QUERY FOR STATUS AND SEARCH
    const query = {
      ...(status && (status === 'active' || status === 'inactive') && {status}),
      ...(search && { name: { $regex: search, $options: "i" } }),
    }

    // SORT OPTIONS
    const sortOptions = {};
    if(sortField) {
      sortOptions[sortField] = sortOrder === "asc" ? 1 : -1;
    }

    // PAGINATION
    let pagination = {
      totalItemsPerPage: 3,
      currentPage: Math.max(parseInt(page) || 1, 1)
    }
    const totalItems = await Category.countDocuments(query);
    pagination.totalPages = Math.ceil(totalItems / pagination.totalItemsPerPage);

    // Đảm bảo currentPage không vượt quá totalPages
    pagination.currentPage = Math.min(pagination.currentPage, pagination.totalPages || 1);
    
    pagination.startItem = (pagination.currentPage - 1) * pagination.totalItemsPerPage + 1;
    pagination.endItem = Math.min(pagination.startItem + pagination.totalItemsPerPage - 1, totalItems);

    // STATUS FILTER
    const statusFilter = await utils.createStatusFilter(Category, "category", status);

    const items = await Category
      .find(query)
      .sort(sortOptions)
      .limit(pagination.totalItemsPerPage)
      .skip((pagination.currentPage - 1) * pagination.totalItemsPerPage);

    res.render('admin/category', {
      title: "Product Management",
      layout: "layouts/admin-layout",
      statusFilter,
      items,
      currentStatus: status || "all",
      sortField,
      sortOrder,
      search,
      pagination
    })
  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const renderForm = async (req, res) => {
  try {
    let title = "Add New Category";
    let action = "/admin/category/add";
    let buttonText = "Add Category";
    let item = {
      name: "",
      slug: "",
      status: "active",
      ordering: 0
    }

    if (req.params.id) {
      const id = req.params.id;

      const existingCategory = await Category.findById({_id: id});
      if(!existingCategory) return res.redirect('/admin/category');

      item = existingCategory;
      title = "Edit Category";
      action = `/admin/category/edit/${id}`;
      buttonText = "Update Category"
    }

    res.render("admin/categoryForm", {
      title,
      action,
      buttonText,
      item,
      layout: "layouts/admin-layout"
    })
  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const addCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }
  try {
    const {name, slug, status, ordering, content} = req.body;

    const newCategory = new Category({
      name,
      slug: slugify(slug),
      status,
      ordering,
      content,
      created: {
        user_id: "123",
        user_name: "admin",
        time: moment(new Date()).format('hh:mm DD/MM/YYYY')
      }
    });

    await newCategory.save();

    req.flash('success_msg', 'Thêm mới danh mục thành công');
    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
};

const editCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('back');
  }
  try {
    const {id} = req.params;
    const {name, slug, status, ordering, content} = req.body;

    const updatedCategory = await Category.findByIdAndUpdate(
      id, 
      { name, slug: slugify(slug), status, ordering, content, modified : {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}},
      {new: true}  
    );  

    if(!updatedCategory){
      return res.status(400).send("Category not found!");
    }

    req.flash('success_msg', 'Cập nhật danh mục thành công');
    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
}

const changeStatus = async (req, res) => {
  try {
    const {id, currentStatus} = req.params;
    
    const status = currentStatus === "active" ? "inactive": "active";

    const updatedCategory = await Category.findOneAndUpdate(
      {_id: id},
      {
        status: status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
      {new: true}
    );

    if(!updatedCategory) {
      return res.status(404).send('Category not found!');
    }

    req.flash('success_msg', 'Cập nhật trạng thái thành công');
    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteCategory = async (req, res) => {
  try {
    const {id} = req.params;

    const deletedCategory = await Category.findByIdAndDelete(id);

    if(!deletedCategory) {
      return res.status(404).send("Category not found!");
    }

    req.flash('success_msg', 'Xóa thành công');
    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeMultipleStatus = async (req, res) => {
  try {
    const {status} = req.params;
    const {selectedItems} = req.body;

    if(!selectedItems || selectedItems.length === 0){
      return res.status(400).send({message: "No category selected"});
    }

    const result = await Category.updateMany(
      { _id: { $in: selectedItems } },
      { 
        status: status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      }
    );

    // Kiểm tra số lượng sản phẩm được cập nhật thành công
    if (result.modifiedCount === 0) {
      return res.status(404).send({ message: "No category updated" });
    }


    req.flash('success_msg', 'Cập nhật nhiều trạng thái thành công');
    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
} 

const deleteMultipleCategory = async (req, res) => {
  try {
    const {selectedItems} = req.body;
    
    if(!selectedItems || selectedItems.length === 0) {
      return res.status(400).send({message: "No category selected for deletion"});
    }

    const deletedCategory = await Category.deleteMany({_id: {$in: selectedItems}});

    if(deletedCategory.deletedCount === 0){
      return res.status(400).send({message: "No category found to delete"});
    }

    req.flash('success_msg', 'Xóa nhiều sản phẩm thành công');

    res.redirect('/admin/category');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeOrderingCategory = async (req, res) => {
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
      await Category.findByIdAndUpdate(id, {
        ordering: parseInt(value),
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      });
    }

    req.flash('success_msg', 'Cập nhật ordering thành công');
    res.redirect("/admin/category");
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

module.exports = {
  renderCategory,
  renderForm,
  addCategory,
  editCategory,
  changeStatus,
  changeMultipleStatus,
  deleteCategory,
  deleteMultipleCategory,
  changeOrderingCategory
}