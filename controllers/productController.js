const Items = require('../models/Items');
const utils = require('../helpers/utils');
const { validationResult } = require('express-validator');
const moment = require('moment');
const path = require('path');
const fs = require('fs');

const renderProduct = async (req, res) => {
  try{
    let {status} = req.params;
    let { search, page, sortField = "name", sortOrder = "asc" } = req.query;
    
    // QUERY FOR STATUS AND SEARCH
    const query = {
      ...(status && (status === "active" || status === "inactive") && { status }),
      ...(search && { name: { $regex: search, $options: "i" } }),
    };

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
    const totalItems = await Items.countDocuments(query);
    pagination.totalPages = Math.ceil(totalItems / pagination.totalItemsPerPage);

    // Đảm bảo currentPage không vượt quá totalPages
    pagination.currentPage = Math.min(pagination.currentPage, pagination.totalPages || 1);
    
    pagination.startItem = (pagination.currentPage - 1) * pagination.totalItemsPerPage + 1;
    pagination.endItem = Math.min(pagination.startItem + pagination.totalItemsPerPage - 1, totalItems);

    // STATUS FILTER HELPER
    const statusFilter = await utils.createStatusFilter(Items, "product", status);

    // GET ITEM DB
    const items =  await Items
      .find(query)
      .sort(sortOptions)
      .limit(pagination.totalItemsPerPage)
      .skip((pagination.currentPage - 1) * pagination.totalItemsPerPage);

    // RENDER VIEW
    res.render("admin/product", {
      title: "Product Management",
      layout: "layouts/admin-layout",
      statusFilter,
      items,
      currentStatus: status || "all",
      search,
      sortField,
      sortOrder,
      pagination: {
        ...pagination,
        totalItems,
      }
    })
  }
  catch(e){
    console.error(e);
    res.status(500).send("Server error");
  }
}

const renderForm = async (req, res) => {
  let title = "Add New Product";
  let action = "/admin/product/add";
  let buttonText = "Add Product";
  let item = {
    name: "",
    status: "active",
    ordering: 0
  }

  const oldData = req.flash('old_data')[0];

  if (req.params.id) {
    const id = req.params.id;

    const existingProduct = await Items.findById({_id: id});
    if(!existingProduct) return res.redirect('/admin/product');

    item = existingProduct;
    title = "Edit Product";
    action = `/admin/product/edit/${id}`;
    buttonText = "Update Product"
  }

  res.render("admin/productForm", {
    title,
    action,
    buttonText,
    item: oldData || item,
    layout: "layouts/admin-layout"
  })
};

const addProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);
    req.flash('old_data', req.body);
    return res.redirect('/admin/product/form');
  }

  try{
    const {name, status, ordering, content, price} = req.body;
    const image = req.file;

    const newItem = new Items({
      name,
      status,
      ordering,
      content,
      price,
      image: image ? `/uploads/products/${image.filename}` : null,
      created: {
        user_id: "123",
        user_name: "admin",
        time: moment(new Date()).format('hh:mm DD/MM/YYYY')
      }
    });

    await newItem.save();

    req.flash('success_msg', 'Thêm mới sản phẩm thành công');
    res.redirect('/admin/product');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const editProduct = async (req, res) => {
  const errors = validationResult(req);
  const { id } = req.params;

  if (!errors.isEmpty()) {
    const errorList = errors.array().map(err => `<li>${err.msg}</li>`).join('');
    req.flash('error_msg', `<ul>${errorList}</ul>`);

    // Lưu lại thông tin người dùng nhập vào để giữ nguyên form khi reload lại
    req.flash('old_data', req.body);

    return res.redirect('back');
  }

  try {
    const {name, status, ordering, content, price} = req.body;

    let updateData = {
      name, status, ordering, content, price,
      modified: {
        user_id: 123,
        user_name: "admin",
        time: moment(new Date()).format('hh:mm DD/MM/YYYY')
      }
    };

    const oldItem = await Items.findById(id);
    if(!oldItem) return res.status(400).send('Product not found!');
    if(req.file) {
      if(oldItem && oldItem.image) {
        const oldImagePath = path.join(__dirname, '..', 'public', oldItem.image);

        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      updateData.image = `/uploads/products/${req.file.filename}`
    } else {
      updateData.image = oldItem.image;
    }

    const updatedItems = await Items.findByIdAndUpdate(
      id, 
      updateData,
      {new: true}  
    );  

    if(!updatedItems){
      return res.status(400).send("Product not found!");
    }

    req.flash('success_msg', 'Cập nhật sản phẩm thành công');
    res.redirect('/admin/product');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
} 

const changeStatus = async (req, res) => {
  try{
    const {id, currentStatus} = req.params;
    
    const status = currentStatus === "active" ? "inactive": "active";

    const updatedItem = await Items.findOneAndUpdate(
      {_id: id},
      {
        status: status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      },
      {new: true}
    );

    if(!updatedItem) {
      return res.status(404).send('Item not found!');
    }

    req.flash('success_msg', 'Cập nhật trạng thái thành công');
    res.redirect('/admin/product');
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const changeMultipleStatus = async (req, res) => {
  try{
    const {status} = req.params;
    const {selectedItems} = req.body;

    if(!selectedItems || selectedItems.length === 0){
      return res.status(400).send({message: "No products selected"});
    }

    const result = await Items.updateMany(
      { _id: { $in: selectedItems } },
      { 
        status: status,
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      }
    );

    // Kiểm tra số lượng sản phẩm được cập nhật thành công
    if (result.modifiedCount === 0) {
      return res.status(404).send({ message: "No products updated" });
    }


    req.flash('success_msg', 'Cập nhật nhiều trạng thái thành công');
    res.redirect('/admin/product');

  } catch(e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

const deleteProduct = async (req, res) => {
  try{
    const {id} = req.params;

    const deletedItem = await Items.findByIdAndDelete(id);

    if(!deletedItem) {
      return res.status(404).send("Product not found!");
    }

    req.flash('success_msg', 'Xóa thành công');
    res.redirect('/admin/product');
  } catch (e) {
    console.log(e);
    res.status(500).send("Server Error");
  }
}

const deleteMultipleProduct = async (req, res) => {
  try {
    const {selectedItems} = req.body;
    
    if(!selectedItems || selectedItems.length === 0) {
      return res.status(400).send({message: "No products selected for deletion"});
    }

    const deletedProduct = await Items.deleteMany({_id: {$in: selectedItems}});

    if(deletedProduct.deletedCount === 0){
      return res.status(400).send({message: "No products found to delete"});
    }

    req.flash('success_msg', 'Xóa nhiều sản phẩm thành công');

    res.redirect('/admin/product');
  } catch(e) {
    console.error(e);
    res.status(500).send("Server Error");
  }
}

const changeOrderingProduct = async (req, res) => {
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
      await Items.findByIdAndUpdate(id, {
        ordering: parseInt(value),
        modified: {user_id: 123, user_name: "admin", time: moment(new Date()).format('hh:mm DD/MM/YYYY')}
      });
    }

    req.flash('success_msg', 'Cập nhật ordering thành công');
    res.redirect("/admin/product");
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error");
  }
}

module.exports = {
  renderProduct,
  renderForm,
  addProduct,
  editProduct,
  deleteProduct,
  deleteMultipleProduct,
  changeStatus,
  changeMultipleStatus,
  changeOrderingProduct,
}