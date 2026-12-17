import { Pagination } from "@mui/material";
import RenderNotFound from "../notFound/renderNotFound";
import AppointmentCard from "./AppointmentCard";
import { AppointmentResponse } from "../../interface/Appointment_interface";

interface AppointmentListProps {
  appointments: AppointmentResponse[];
  statusMap: Record<string, { label: string; color: string }>;
  handleOpenModal: (appointment: AppointmentResponse) => void;
  handleOpenPaymentModal: (appointment: AppointmentResponse) => void;
  handleDeleted: (id: number) => void;
  currentPage: number;
  pageSize: number;
  handlePageChange: (event: React.ChangeEvent<unknown>, value: number) => void;
}

const AppointmentList: React.FC<AppointmentListProps> = ({
  appointments,
  statusMap,
  handleOpenModal,
  handleOpenPaymentModal,
  handleDeleted,
  currentPage,
  pageSize,
  handlePageChange,
}) => {
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const displayedAppointments = appointments.slice(startIndex, endIndex);
  return (
    <div>
      {displayedAppointments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedAppointments.map((item) => (
            <AppointmentCard
              key={item.id}
              item={item}
              statusMap={statusMap}
              handleOpenModal={handleOpenModal}
              handleOpenPaymentModal={handleOpenPaymentModal}
              handleDeleted={handleDeleted}
            />
          ))}
        </div>
      ) : (
        <RenderNotFound />
      )}

      {displayedAppointments.length > 0 && appointments.length > pageSize && (
        <div className="flex justify-center mt-6">
          <Pagination
            count={Math.ceil(appointments.length / pageSize)}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
          />
        </div>
      )}
    </div>
  );
};

export default AppointmentList;
