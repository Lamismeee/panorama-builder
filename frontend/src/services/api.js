import axios from "axios";


const API_BASE_URL = "http://localhost:5000";


export const stitchImages = async (files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const response = await axios.post(`${API_BASE_URL}/api/stitch`, formData);

  return response.data;
};


export const clearTempFiles = async () => {
  const response = await axios.delete(`${API_BASE_URL}/api/clear`);
  return response.data;
};


export const buildImageUrl = (path) => {
  if (!path) return "";
  return `${API_BASE_URL}${path}`;
};


export const downloadImageFile = async (
  imageUrl,
  filename = "panorama-result.jpg",
) => {
  const response = await fetch(imageUrl);

  if (!response.ok) {
    throw new Error("Khong the tai anh Panorama.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};
