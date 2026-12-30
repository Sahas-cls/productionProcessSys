import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
// import AdminPanel from "./pages/admin/AdminPanel";
import { UserProvider } from "./contexts/userContext";
import FactoryPage from "./pages/FactoryPage";
import CustomerPage from "./pages/CustomerPage";
import SeasonPage from "./pages/SeasonPage";
import StylePage from "./pages/StylePage";
import MachinePage from "./pages/MachinePage";
import AddOperationBulletingPage from "./pages/AddOperationBulletingPage";
import ViewOperationBulletingPage from "./pages/ViewOperationBulletingPage";
import ViewOperation from "./components/ViewOperation";
import ViewMachinePage from "./pages/ViewMachinePage";
import ViewHelperOperation from "./pages/ViewHelperOperation";
import EditSubOperationPage from "./pages/admin/EditSubOperationPage";
import AddLayoutPage from "./pages/AddLayoutPage";
import ViewLayoutPage from "./pages/ViewLayoutPage";
import ViewWorkstationPage from "./pages/ViewWorkstationPage";
import { useAuth } from "./hooks/useAuth";
import Reports from "./components/ReportsPage";
import WatchVideos from "./components/WatchVideos";
import UploadMachine from "./components/UploadMachine";
import DashboardPage from "./pages/DashboardPage";
import VideoPage from "./pages/VideoPage";
import VideoGallery from "./pages/VideoGallery";
import ImageGallery from "./pages/ImageGallery";
import TechPackGallery from "./pages/TechPackGallery";
import NeedleThreatsPage from "./pages/NeedleThreatsPage";
import NotificationPage from "./pages/NotificationPage";
import ManageUsersPage from "./pages/admin/ManageUsersPage";
import HelperWorkstationPage from "./pages/HelperWorkstationPage";
import HelperVideoGallery from "./pages/HelperVideoGallery";
import HelperImageGallery from "./pages/HelperImageGallery";
import TestUpload from "./pages/TestUpload";
import SpecialVideoUpload from "./pages/SpecialVideoUpload";
import SpecialVideos from "./pages/SpecialVideos";
import AttachmentPage from "./pages/AttachmentPage";
import JigOperationsPage from "./pages/JigOperationsPage";
import AttachmentMediaPage from "./pages/AttachmentMediaPage";
import JigOperationsMediaPage from "./pages/JigOperationsMediaPage";
import LayoutPage from "./pages/LayoutPage";
import { LayoutAttachmentPage } from "./pages/LayoutAttachmentPage";
import HasMovedPage from "./pages/HasMovedPage";
import AppLayout from "./components/AppLayout";
import PageLoader from "./components/PageLoader";

const App = () => {
  const { user, loading } = useAuth(); // ✅ use inside component

  // alert(user?.userRole);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          {/* Full-screen pages */}
          <Route path="/" element={<Login />} />
          <Route path="/user/registration" element={<Register />} />
          <Route path="/test" element={<TestUpload />} />

          {/* Pages with the sidebar and header */}
          <Route element={<AppLayout />}>
            {/* <Route path="/admin-panel" element={<AdminPanel />} /> */}
            <Route path="/factory" element={<FactoryPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/customer" element={<CustomerPage />} />
            <Route path="/season" element={<SeasonPage />} />
            <Route path="/style" element={<StylePage />} />
            <Route path="/machine" element={<MachinePage />} />
            <Route path="/needleThreats" element={<NeedleThreatsPage />} />

            <Route
              path="/operation-bulletin/add"
              element={<AddOperationBulletingPage />}
            />
            <Route
              path="/operation-bulletin/list"
              element={<ViewOperationBulletingPage />}
            />
            <Route path="/Layout" element={<LayoutPage />} />

            {/* layout attachments */}
            <Route path="/layout/:styleId" element={<LayoutAttachmentPage />} />

            <Route
              path="/operation-bulletin/operation-details"
              element={<ViewOperation />}
            />
            <Route
              path="/operation-bulletin/helper-operation-details"
              element={<ViewHelperOperation />}
            />
            <Route path="/view-machine" element={<ViewMachinePage />} />

            <Route
              path="/technical-data"
              element={
                <HasMovedPage
                  title="Technical Data"
                  text="Open a style in the list of operations, then choose Technical data on a sub-operation."
                  to="/operation-bulletin/list"
                  linkLabel="Go to Operations"
                />
              }
            />

            {/* edit main operation */}
            <Route
              path="/operations/edit/:id"
              element={
                <HasMovedPage
                  title="Edit Operation"
                  text="Open a style in the list of operations to add, edit or delete its operations."
                  to="/operation-bulletin/list"
                  linkLabel="Go to Operations"
                />
              }
            />

            {/* edit sub operation */}
            <Route
              path="/operations/edit-sub-operation"
              element={<EditSubOperationPage />}
            />

            {/* to create new layout */}
            <Route
              path="/layout/create-new-layout/:styleId?"
              element={<AddLayoutPage userRole={user?.userRole} />}
            />

            {/* to display all layouts */}
            <Route path="/bulletin/list-view" element={<ViewLayoutPage />} />

            {/* to display workstations */}
            <Route
              path="/workstation/list-view/:layoutId/:styleId/:styleNo"
              element={<ViewWorkstationPage userRole={user?.userRole} />}
            />
            <Route
              path="/bulletin/:styleId"
              element={<ViewWorkstationPage userRole={user?.userRole} />}
            />

            {/* helper workstation list */}
            <Route
              path="/helper-workstation/:styId/:layoutId"
              element={<HelperWorkstationPage />}
            />

            {/* to edit workstation */}
            <Route
              path="/workstation/edit"
              element={
                <HasMovedPage
                  title="Workstations"
                  text="Open the operation bulletin of a style to see its operations."
                  to="/bulletin/list-view"
                  linkLabel="Go to Operation Bulletin"
                />
              }
            />

            {/* to upload medias */}
            <Route
              path="/sub-Operation/add-media"
              element={
                <HasMovedPage
                  title="Upload Media"
                  text="Open the operation bulletin of a style, then choose Upload media on an operation."
                  to="/bulletin/list-view"
                  linkLabel="Go to Operation Bulletin"
                />
              }
            />

            {/* the camera is part of the upload window */}
            <Route
              path="/open-camera"
              element={
                <HasMovedPage
                  title="Camera"
                  text="Open the operation bulletin of a style, then choose Upload media on an operation."
                  to="/bulletin/list-view"
                  linkLabel="Go to Operation Bulletin"
                />
              }
            />

            {/* for display reports */}
            <Route path="/reports" element={<Reports />} />

            {/* for manage users */}
            <Route path="/manage-users" element={<ManageUsersPage />} />

            {/* to watch videos on component */}
            <Route path="/sub-operation/allMedia" element={<WatchVideos />} />
            <Route path="/sub-operation/videos" element={<VideoGallery />} />
            <Route path="/sub-operation/images" element={<ImageGallery />} />
            <Route path="/style/tech-packs" element={<TechPackGallery />} />

            {/* to upload special videos */}
            <Route
              path="/special-videos/upload-new-video"
              element={<SpecialVideoUpload />}
            />
            {/* to watch uploaded special videos */}
            <Route path="/special/uploaded-videos" element={<SpecialVideos />} />

            {/* NOTE  INNOVATION SEC NAV */}
            {/* attachments */}
            <Route path="/innovations/attachments" element={<AttachmentPage />} />
            <Route
              path="/innovations/attachments/:folderId"
              element={<AttachmentMediaPage />}
            />

            {/* Git operations */}
            {/* <Route
              path="/innovations/jig-operations"
              element={<JigOperationsPage />}
            />

            <Route
              path="/innovations/jig-operations/:opId"
              element={<JigOperationsMediaPage />}
            /> */}

            <Route
              path="/innovations/jig-operations"
              element={<JigOperationsPage />}
            />
            <Route
              path="/innovations/jig-operations/:folderId"
              element={<JigOperationsMediaPage />}
            />

            <Route
              path="/sub-operation/tech_packs"
              element={<TechPackGallery />}
            />
            {/* to watch helper operation videos and images */}
            <Route
              path="/helper/videos/:hOpId"
              element={<HelperVideoGallery />}
            />
            <Route
              path="/helper/images/:hOpId"
              element={<HelperImageGallery />}
            />
            <Route
              path="/style/documents"
              element={
                <HasMovedPage
                  title="Style Documents"
                  text="Files of a style are kept with its layouts."
                  to="/Layout"
                  linkLabel="Go to Layouts"
                />
              }
            />

            <Route path="/user/notifications" element={<NotificationPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
};

export default App;
