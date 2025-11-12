const { body } = require('express-validator');

exports.validateProduct = [
  body('name')
    .notEmpty().withMessage('Tên sản phẩm không được để trống'),
  body('status')
    .isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
  body('ordering')
    .notEmpty().withMessage('Thứ tự không được để trống'),
  body('content')
    .notEmpty().withMessage('Nội dung không được để trống'),
  body('price')
    .notEmpty().withMessage('Giá không được để trống'),
  body('image')
    .custom((value, {req}) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

      if(!req.params.id){
        if(!req.file) {
          throw new Error('Vui lòng upload hình ảnh');
        }
      }

      if (req.file && !allowedTypes.includes(req.file.mimetype)) {
        throw new Error('Chỉ chấp nhận file ảnh (jpg, png, gif)');
      }

      return true;
    })
];

exports.validateGroup = [
  body('name')
    .notEmpty().withMessage('Tên sản phẩm không được để trống'),
  body('status')
    .isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
  body('ordering')
    .notEmpty().withMessage('Thứ tự không được để trống'),
]

exports.validateUser = [
  body('username')
    .notEmpty().withMessage('Username không được để trống'),
  body('password')
    .notEmpty().withMessage('Mật khẩu không được để trống'),
  body('fullName')
    .notEmpty().withMessage('Tên không được để trống'),
  body('email')
    .notEmpty().withMessage('Email không được để trống'),
  body('status')
    .isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
  body('group')
    .notEmpty().withMessage('Vui lòng chọn group')
    .isMongoId().withMessage('ID group không hợp lệ')
]

exports.validateCategory = [
  body('name')
    .notEmpty().withMessage('Tên sản phẩm không được để trống'),
  body('slug')
    .notEmpty().withMessage('Slug không được để trống'),
  body('status')
    .isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
  body('ordering')
    .notEmpty().withMessage('Thứ tự không được để trống'),
  body('content')
    .notEmpty().withMessage('Nội dung không được để trống')
];
